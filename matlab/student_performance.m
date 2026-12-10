% STUDENT PERFORMANCE ANALYSIS AND CLASS MONITORING SYSTEM
% MATLAB Fundamentals Mini Project - Version 2.0

clc;
clear;
close all;

disp('====================================================');
disp('   STUDENT PERFORMANCE ANALYSIS AND CLASS MONITORING');
disp('====================================================');

% Get number of students
while true
    n = input('Enter number of students: ');
    if isnumeric(n) && isscalar(n) && isfinite(n) && n >= 1 && n == floor(n)
        break;
    else
        disp('Enter a valid positive integer.');
    end
end

% Subject names
subjects = {'Mathematics', 'Physics', 'Chemistry', ...
            'Computer Science', 'English'};

% Initialize variables
names = cell(n,1);
rollNo = cell(n,1);
marks = zeros(n,5);
totalMarks = zeros(n,1);
averageMarks = zeros(n,1);
percentage = zeros(n,1);
grades = cell(n,1);
results = cell(n,1);
remarks = cell(n,1);
ranks = zeros(n,1);

% Enter student details and marks
for i = 1:n

    fprintf('\n========== STUDENT %d ==========\n',i);

    % Student name
    while true
        names{i} = strtrim(input('Enter student name: ','s'));
        if ~isempty(names{i})
            break;
        else
            disp('Name cannot be empty.');
        end
    end

    % Roll number
    while true
        rollNo{i} = strtrim(input('Enter roll number: ','s'));
        if ~isempty(rollNo{i})
            break;
        else
            disp('Roll number cannot be empty.');
        end
    end

    % Enter subject marks
    fprintf('\nEnter marks out of 100:\n');

    for j = 1:5
        while true
            m = input([subjects{j}, ': ']);

            if isnumeric(m) && isscalar(m) && ...
                    isfinite(m) && m >= 0 && m <= 100
                marks(i,j) = m;
                break;
            else
                disp('Invalid marks! Enter a number from 0 to 100.');
            end
        end
    end

    % Calculate total, average and percentage
    totalMarks(i) = sum(marks(i,:));
    averageMarks(i) = mean(marks(i,:));
    percentage(i) = (totalMarks(i)/500)*100;

    % Pass or fail and grade calculation
    if all(marks(i,:) >= 35)

        results{i} = 'PASS';

        if percentage(i) >= 90
            grades{i} = 'A+';
        elseif percentage(i) >= 80
            grades{i} = 'A';
        elseif percentage(i) >= 70
            grades{i} = 'B';
        elseif percentage(i) >= 60
            grades{i} = 'C';
        elseif percentage(i) >= 50
            grades{i} = 'D';
        else
            grades{i} = 'E';
        end

    else
        results{i} = 'FAIL';
        grades{i} = 'F';
    end

    % Performance remarks
    if percentage(i) >= 90 && strcmp(results{i},'PASS')
        remarks{i} = 'Excellent';
    elseif percentage(i) >= 80 && strcmp(results{i},'PASS')
        remarks{i} = 'Very Good';
    elseif percentage(i) >= 70 && strcmp(results{i},'PASS')
        remarks{i} = 'Good';
    elseif percentage(i) >= 50 && strcmp(results{i},'PASS')
        remarks{i} = 'Average';
    else
        remarks{i} = 'Needs Improvement';
    end

end

% Calculate subject-wise class average
subjectAverage = mean(marks,1);

% Calculate class statistics
classAverage = mean(percentage);
highestTotal = max(totalMarks);
lowestTotal = min(totalMarks);

topperIndex = find(totalMarks == highestTotal,1);
lowestIndex = find(totalMarks == lowestTotal,1);

passCount = sum(strcmp(results,'PASS'));
failCount = sum(strcmp(results,'FAIL'));

% Grade distribution
gradeNames = {'A+','A','B','C','D','E','F'};
gradeCounts = zeros(1,7);

for i = 1:7
    gradeCounts(i) = sum(strcmp(grades,gradeNames{i}));
end

% Ranking students
[sortedTotals, order] = sort(totalMarks,'descend');

for i = 1:n
    ranks(order(i)) = i;
end

% Give equal rank to students with equal marks
for i = 2:n
    if sortedTotals(i) == sortedTotals(i-1)
        ranks(order(i)) = ranks(order(i-1));
    end
end

% Display individual student results
disp(' ');
disp('================ STUDENT RESULTS ================');

for i = 1:n

    fprintf('\nStudent Name   : %s\n',names{i});
    fprintf('Roll Number    : %s\n',rollNo{i});
    fprintf('Total Marks    : %.2f / 500\n',totalMarks(i));
    fprintf('Average Marks  : %.2f\n',averageMarks(i));
    fprintf('Percentage     : %.2f%%\n',percentage(i));
    fprintf('Result         : %s\n',results{i});
    fprintf('Grade          : %s\n',grades{i});
    fprintf('Rank           : %d\n',ranks(i));
    fprintf('Remarks        : %s\n',remarks{i});

end

disp('==================================================');

% Display class performance summary
disp(' ');
disp('============= CLASS PERFORMANCE SUMMARY =============');

fprintf('Total Students       : %d\n',n);
fprintf('Class Average        : %.2f%%\n',classAverage);
fprintf('Highest Percentage   : %.2f%%\n',percentage(topperIndex));
fprintf('Lowest Percentage    : %.2f%%\n',percentage(lowestIndex));
fprintf('Class Topper         : %s\n',names{topperIndex});
fprintf('Lowest Scorer        : %s\n',names{lowestIndex});
fprintf('Students Passed      : %d\n',passCount);
fprintf('Students Failed      : %d\n',failCount);
fprintf('Pass Percentage      : %.2f%%\n',(passCount/n)*100);

disp('======================================================');

% Display subject-wise average
disp(' ');
disp('========== SUBJECT-WISE CLASS AVERAGE ==========');

for j = 1:5
    fprintf('%-20s : %.2f\n',subjects{j},subjectAverage(j));
end

disp('================================================');

% GRAPH 1: Subject-wise average marks
figure('Name','Subject-wise Analysis');

bar(subjectAverage);
hold on;
yline(35,'r--','Pass Mark');
set(gca,'XTick',1:5,'XTickLabel',subjects);
xtickangle(25);
ylim([0 110]);
xlabel('Subjects');
ylabel('Average Marks');
title('Subject-wise Class Performance');
grid on;
hold off;

% GRAPH 2: Student performance comparison
figure('Name','Student Comparison');

bar(totalMarks);
set(gca,'XTick',1:n,'XTickLabel',names);
xtickangle(30);
xlabel('Students');
ylabel('Total Marks out of 500');
title('Student Performance Comparison');
grid on;

% GRAPH 3: Grade distribution
figure('Name','Grade Distribution');

pie(gradeCounts,gradeNames);
title('Class Grade Distribution');

% GRAPH 4: Pass and fail analysis
figure('Name','Pass Fail Analysis');

pie([passCount failCount],{'Passed','Failed'});
title('Class Pass and Fail Analysis');

% Save results to CSV file
fileID = fopen('Student_Performance_Report.csv','w');

if fileID == -1
    error('Unable to create CSV report file.');
end

fprintf(fileID,'Name,Roll Number,Total,Average,Percentage,Result,Grade,Rank,Remarks\n');

for i = 1:n

    csvName = strrep(names{i},'"','""');
    csvRoll = strrep(rollNo{i},'"','""');

    fprintf(fileID,'" %s","%s",%.2f,%.2f,%.2f,"%s","%s",%d,"%s"\n', ...
        csvName,csvRoll,totalMarks(i),averageMarks(i), ...
        percentage(i),results{i},grades{i},ranks(i),remarks{i});

end

fclose(fileID);

disp(' ');
disp('Student Performance Report saved successfully!');
disp('File Name: Student_Performance_Report.csv');
disp('All analysis completed successfully!');
