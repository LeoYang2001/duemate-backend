import Assignment from './assignment.js';
import StudentAssignment from './studentAssignment.js';

// Set up associations
StudentAssignment.belongsTo(Assignment, {
  foreignKey: 'assignmentId',
  targetKey: 'id',
  as: 'assignment'
});

Assignment.hasMany(StudentAssignment, {
  foreignKey: 'assignmentId',
  sourceKey: 'id',
  as: 'studentAssignments'
});

export { Assignment, StudentAssignment };
