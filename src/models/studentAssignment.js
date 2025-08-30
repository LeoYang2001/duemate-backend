import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const StudentAssignment = sequelize.define('StudentAssignment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'Student email to identify the student'
  },
  term: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'Academic term (e.g., "2025 Fall", "2026 Spring")'
  },
  assignmentId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'Reference to the assignment ID from Canvas'
  },
  course_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  // Custom student-specific fields
  ifFinished: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    comment: 'Whether this student finished the assignment'
  },
  ifScheduled: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    comment: 'Whether this student scheduled the assignment'
  },
}, {
  tableName: 'student_assignments',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['email', 'term', 'assignmentId']
    },
    {
      fields: ['email', 'term']
    },
    {
      fields: ['email']
    }
  ]
});

export default StudentAssignment;
