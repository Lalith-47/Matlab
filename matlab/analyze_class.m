% Headless MATLAB / GNU Octave Analysis Script
% Executes the Student Performance Analysis & Class Monitoring System v2.0 logic
% Usage: octave-cli --no-gui --quiet analyze_class.m <input.json> <output.json>

args = argv();
if numel(args) < 2
    error('Usage: analyze_class.m <input.json> <output.json>');
end

inputPath = args{1};
outputPath = args{2};

rawJson = fileread(inputPath);
payload = jsondecode(rawJson);

% Handle struct array vs cell array from jsondecode
if isstruct(payload.students)
    n = numel(payload.students);
    getStudent = @(idx) payload.students(idx);
else
    n = numel(payload.students);
    getStudent = @(idx) payload.students{idx};
end

subjects = {'Mathematics', 'Physics', 'Chemistry', 'Computer Science', 'English'};
passMark = 35;

names = cell(n, 1);
rollNo = cell(n, 1);
marks = zeros(n, 5);
totalMarks = zeros(n, 1);
averageMarks = zeros(n, 1);
percentage = zeros(n, 1);
grades = cell(n, 1);
results = cell(n, 1);
remarks = cell(n, 1);
ranks = zeros(n, 1);

for i = 1:n
    st = getStudent(i);
    names{i} = strtrim(st.name);
    rollNo{i} = strtrim(st.rollNo);

    mRow = st.marks;
    if iscell(mRow)
        mRow = cell2mat(mRow);
    end
    marks(i, :) = double(mRow(:)');

    % Calculate total, average and percentage
    totalMarks(i) = sum(marks(i, :));
    averageMarks(i) = mean(marks(i, :));
    percentage(i) = (totalMarks(i) / 500) * 100;

    % Pass or fail and grade calculation
    if all(marks(i, :) >= passMark)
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
    if percentage(i) >= 90 && strcmp(results{i}, 'PASS')
        remarks{i} = 'Excellent';
    elseif percentage(i) >= 80 && strcmp(results{i}, 'PASS')
        remarks{i} = 'Very Good';
    elseif percentage(i) >= 70 && strcmp(results{i}, 'PASS')
        remarks{i} = 'Good';
    elseif percentage(i) >= 50 && strcmp(results{i}, 'PASS')
        remarks{i} = 'Average';
    else
        remarks{i} = 'Needs Improvement';
    end
end

% Subject-wise class average
subjectAverage = mean(marks, 1);

% Class statistics
classAverage = mean(percentage);
highestTotal = max(totalMarks);
lowestTotal = min(totalMarks);

topperIndex = find(totalMarks == highestTotal, 1);
lowestIndex = find(totalMarks == lowestTotal, 1);

passCount = sum(strcmp(results, 'PASS'));
failCount = sum(strcmp(results, 'FAIL'));
passPercentage = (passCount / n) * 100;

% Grade distribution
gradeNames = {'A+', 'A', 'B', 'C', 'D', 'E', 'F'};
gradeCounts = zeros(1, 7);
for k = 1:7
    gradeCounts(k) = sum(strcmp(grades, gradeNames{k}));
end

% Ranking students (equal rank for equal marks)
[sortedTotals, order] = sort(totalMarks, 'descend');
for i = 1:n
    ranks(order(i)) = i;
end
for i = 2:n
    if sortedTotals(i) == sortedTotals(i - 1)
        ranks(order(i)) = ranks(order(i - 1));
    end
end

% Build output struct matching API schema
studentRecords = cell(1, n);
for i = 1:n
    rec = struct();
    rec.index = i - 1;
    rec.name = names{i};
    rec.rollNo = rollNo{i};
    rec.marks = marks(i, :);
    rec.totalMarks = round(totalMarks(i) * 100) / 100;
    rec.averageMarks = round(averageMarks(i) * 100) / 100;
    rec.percentage = round(percentage(i) * 100) / 100;
    rec.result = results{i};
    rec.grade = grades{i};
    rec.remark = remarks{i};
    rec.rank = ranks(i);
    studentRecords{i} = rec;
end

subjectAvgList = cell(1, 5);
for j = 1:5
    sRec = struct();
    sRec.subject = subjects{j};
    sRec.average = round(subjectAverage(j) * 100) / 100;
    subjectAvgList{j} = sRec;
end

gradeDistList = cell(1, 7);
for k = 1:7
    gRec = struct();
    gRec.grade = gradeNames{k};
    gRec.count = gradeCounts(k);
    gradeDistList{k} = gRec;
end

summary = struct();
summary.totalStudents = n;
summary.classAverage = round(classAverage * 100) / 100;
summary.highestPercentage = round(percentage(topperIndex) * 100) / 100;
summary.lowestPercentage = round(percentage(lowestIndex) * 100) / 100;
summary.classTopper = names{topperIndex};
summary.lowestScorer = names{lowestIndex};
summary.passCount = passCount;
summary.failCount = failCount;
summary.passPercentage = round(passPercentage * 100) / 100;

out = struct();
out.engine = ['GNU Octave ', version()];
out.subjects = subjects;
out.passMark = passMark;
out.students = studentRecords;
out.summary = summary;
out.subjectAverages = subjectAvgList;
out.gradeDistribution = gradeDistList;

fid = fopen(outputPath, 'w');
if fid == -1
    error('Unable to open output JSON file.');
end
fprintf(fid, '%s', jsonencode(out));
fclose(fid);
