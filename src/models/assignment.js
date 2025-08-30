import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Assignment = sequelize.define('Assignment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    allowNull: false,
    comment: 'Canvas assignment ID'
  },
  course_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  created_at: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  due_at: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  grading_type: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  lock_at: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  is_quiz_assignment: {
    type: DataTypes.BOOLEAN,
    allowNull: true,
    defaultValue: false,
  },
  lock_explanation: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  points_possible: {
    type: DataTypes.FLOAT,
    allowNull: true,
  },
}, {
  tableName: 'assignments',
  timestamps: true,
});

export default Assignment;
