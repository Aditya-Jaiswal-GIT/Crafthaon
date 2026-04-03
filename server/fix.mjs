import fs from 'fs';
import path from 'path';

const studentFile = path.resolve('src/controllers/student.controller.ts');
let studentCode = fs.readFileSync(studentFile, 'utf8');
studentCode = studentCode.replace(/req\.params\.id/g, '(req.params.id as string)');
studentCode = studentCode.replace(/student\.user/g, '(student as any).user');
fs.writeFileSync(studentFile, studentCode);

const teacherFile = path.resolve('src/controllers/teacher.controller.ts');
let teacherCode = fs.readFileSync(teacherFile, 'utf8');
teacherCode = teacherCode.replace(/req\.params\.id/g, '(req.params.id as string)');
teacherCode = teacherCode.replace(/teacher\.user/g, '(teacher as any).user');
fs.writeFileSync(teacherFile, teacherCode);

const classFile = path.resolve('src/controllers/class.controller.ts');
let classCode = fs.readFileSync(classFile, 'utf8');
classCode = classCode.replace(/req\.params\.id/g, '(req.params.id as string)');
fs.writeFileSync(classFile, classCode);

console.log('Fixes applied');
