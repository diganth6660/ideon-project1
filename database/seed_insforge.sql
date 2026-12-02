-- Seed AIET 11 Academic Courses
INSERT INTO courses (name, code, department, description) VALUES
('Agricultural Engineering', 'AG', 'Engineering', 'Department of Agricultural Engineering at AIET Mijar'),
('Artificial Intelligence & Machine Learning Engineering', 'AIML', 'Computer Science', 'Department of Artificial Intelligence & Machine Learning Engineering at AIET Mijar'),
('Civil Engineering', 'CV', 'Engineering', 'Department of Civil Engineering at AIET Mijar'),
('Computer Science & Engineering', 'CSE', 'Computer Science', 'Department of Computer Science & Engineering at AIET Mijar'),
('Computer Science & Engineering (IoT & Cyber Security including Blockchain Technology)', 'CSE-IOT', 'Computer Science', 'Department of CSE (IoT & Cyber Security including Blockchain Technology) at AIET Mijar'),
('Computer Science & Engineering (Data Science)', 'CSE-DS', 'Computer Science', 'Department of CSE (Data Science) at AIET Mijar'),
('Computer Science & Engineering (Design)', 'CSE-DES', 'Computer Science', 'Department of CSE (Design) at AIET Mijar'),
('Electronics & Communication Engineering', 'ECE', 'Electronics', 'Department of Electronics & Communication Engineering at AIET Mijar'),
('Information Science & Engineering', 'ISE', 'Computer Science', 'Department of Information Science & Engineering at AIET Mijar'),
('Mechanical Engineering', 'ME', 'Engineering', 'Department of Mechanical Engineering at AIET Mijar'),
('MBA', 'MBA', 'Management', 'Department of Business Administration at AIET Mijar')
ON CONFLICT (name) DO NOTHING;
