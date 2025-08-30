import User from '../models/user.js';
import { Assignment, StudentAssignment } from '../models/index.js';
import fetch from 'node-fetch';
import { getAssignmentsFromCloud } from '../models/canvasApi.js';

async function fetchAllCourses(baseUrl, apiKey) {
  const response = await fetch(`${baseUrl}/courses?per_page=100`, {
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    }
  });

  if (!response.ok) {
    throw new Error(`Canvas API error: ${response.status} ${response.statusText}`);
  }

  return await response.json();
}

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll();
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createUser = async (req, res) => {
  try {
    const { email, canvasApiKey, school, fullName, scheduleIds } = req.body;
    const newUser = await User.create({
      email,
      canvasApiKey,
      school,
      fullName,
      scheduleIds: scheduleIds || [],
    });
    res.status(201).json(newUser);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getUserById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getUserByEmail = async (req, res) => {
  try {
    const user = await User.findOne({ where: { email: req.params.email } });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const updatedUser = await user.update(req.body);
    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    await user.destroy();
    res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteUserByEmail = async (req, res) => {
  try {
    const user = await User.findOne({ where: { email: req.params.email } });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    await user.destroy();
    res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getCourses = async (req, res) => {
  const apiKey = req.query.apiKey;
  const baseUrl = req.query.baseUrl;
  
  if (!apiKey || !baseUrl) {
    return res.status(400).json({ error: 'Missing apiKey or baseUrl query parameter.' });
  }
  
  try {
    const courses = await fetchAllCourses(baseUrl, apiKey);
    res.json(courses);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch courses', details: err.message });
  }
};

export const getAllAssignmentsFromCloud = async (req, res) => {
  const { apiKey, baseUrl, courseIds } = req.body;
  
  if (!apiKey || !baseUrl || !courseIds || !Array.isArray(courseIds)) {
    return res.status(400).json({ 
      error: 'Missing or invalid apiKey, baseUrl, or courseIds array in request body.' 
    });
  }
  
  try {
    const allAssignments = [];
    
    // Fetch assignments for each course
    for (const courseId of courseIds) {
      try {
        const assignments = await getAssignmentsFromCloud(apiKey, baseUrl, courseId);
        
        // Add course ID to each assignment for reference
        const assignmentsWithCourseId = assignments.map(assignment => ({
          ...assignment,
          course_id: courseId
        }));
        
        allAssignments.push(...assignmentsWithCourseId);
      } catch (err) {
        console.error(`Error fetching assignments for course ${courseId}:`, err.message);
        // Continue with other courses even if one fails
      }
    }
    
    res.json({
      total_assignments: allAssignments.length,
      assignments: allAssignments
    });
  } catch (err) {
    res.status(500).json({ 
      error: 'Failed to fetch assignments from courses', 
      details: err.message 
    });
  }
};

export const getAllAssignmentsFromDB = async (req, res) => {
  const { apiKey, baseUrl, courseIds, email, term } = req.body;
  
  if (!apiKey || !baseUrl || !courseIds || !Array.isArray(courseIds) || !email || !term) {
    return res.status(400).json({ 
      error: 'Missing or invalid apiKey, baseUrl, courseIds array, email, or term in request body.' 
    });
  }
  
  try {
    // Step 1: Fetch assignments from cloud
    const cloudAssignments = [];
    for (const courseId of courseIds) {
      try {
        const assignments = await getAssignmentsFromCloud(apiKey, baseUrl, courseId);
        cloudAssignments.push(...assignments);
      } catch (err) {
        console.error(`Error fetching assignments for course ${courseId}:`, err.message);
      }
    }

    // Step 2: Sync assignments table (general assignment data)
    for (const cloudAssignment of cloudAssignments) {
      try {
        const existingAssignment = await Assignment.findByPk(cloudAssignment.id);
        
        if (existingAssignment) {
          // Update existing assignment
          await existingAssignment.update({
            course_id: cloudAssignment.course_id,
            created_at: cloudAssignment.created_at,
            due_at: cloudAssignment.due_at,
            grading_type: cloudAssignment.grading_type,
            lock_at: cloudAssignment.lock_at,
            is_quiz_assignment: cloudAssignment.is_quiz_assignment,
            lock_explanation: cloudAssignment.lock_explanation,
            name: cloudAssignment.name,
            points_possible: cloudAssignment.points_possible,
          });
        } else {
          // Create new assignment
          await Assignment.create({
            id: cloudAssignment.id,
            course_id: cloudAssignment.course_id,
            created_at: cloudAssignment.created_at,
            due_at: cloudAssignment.due_at,
            grading_type: cloudAssignment.grading_type,
            lock_at: cloudAssignment.lock_at,
            is_quiz_assignment: cloudAssignment.is_quiz_assignment,
            lock_explanation: cloudAssignment.lock_explanation,
            name: cloudAssignment.name,
            points_possible: cloudAssignment.points_possible,
          });
        }

        // Step 3: Sync student-specific assignment data
        const existingStudentAssignment = await StudentAssignment.findOne({
          where: {
            email: email,
            term: term,
            assignmentId: cloudAssignment.id
          }
        });

        if (!existingStudentAssignment) {
          // Create new student assignment with default values
          await StudentAssignment.create({
            email: email,
            term: term,
            assignmentId: cloudAssignment.id,
            course_id: cloudAssignment.course_id,
            ifFinished: false,
            ifScheduled: false,
          });
        }
      } catch (err) {
        console.error(`Error syncing assignment ${cloudAssignment.id}:`, err.message);
      }
    }

    // Step 4: Get assignments for this student with their custom data
    const studentAssignments = await StudentAssignment.findAll({
      where: {
        email: email,
        term: term,
        course_id: courseIds
      },
      include: [
        {
          model: Assignment,
          as: 'assignment',
          foreignKey: 'assignmentId',
          required: true
        }
      ],
      order: [['assignment', 'due_at', 'ASC']]
    });

    // Step 5: Format response combining assignment data with student data
    const formattedAssignments = studentAssignments.map(studentAssignment => {
      const assignment = studentAssignment.assignment;
      return {
        id: assignment.id,
        course_id: assignment.course_id,
        created_at: assignment.created_at,
        due_at: assignment.due_at,
        grading_type: assignment.grading_type,
        lock_at: assignment.lock_at,
        is_quiz_assignment: assignment.is_quiz_assignment,
        lock_explanation: assignment.lock_explanation,
        name: assignment.name,
        points_possible: assignment.points_possible,
        ifFinished: studentAssignment.ifFinished,
        ifScheduled: studentAssignment.ifScheduled,
      };
    });

    res.json({
      total_assignments: formattedAssignments.length,
      assignments: formattedAssignments
    });
  } catch (err) {
    res.status(500).json({ 
      error: 'Failed to sync and fetch assignments from database', 
      details: err.message 
    });
  }
};

export const getAssignmentDetail = async (req, res) => {
  const apiKey = req.query.apiKey;
  const baseUrl = req.query.baseUrl;
  const courseId = req.query.courseId;
  const assignmentId = req.query.assignmentId;
  
  if (!apiKey || !baseUrl || !courseId || !assignmentId) {
    return res.status(400).json({ 
      error: 'Missing apiKey, baseUrl, courseId, or assignmentId query parameter.' 
    });
  }
  
  try {
    const url = `${baseUrl}/courses/${courseId}/assignments/${assignmentId}/submissions/self`;
    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
    });

    if (!response.ok) {
      throw new Error(`Canvas API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ 
      error: 'Failed to fetch assignment detail', 
      details: err.message 
    });
  }
};

export const updateAssignmentFinished = async (req, res) => {
  const { assignmentId, term, email, ifFinished } = req.body;
  
  if (!assignmentId || !term || !email || typeof ifFinished !== 'boolean') {
    return res.status(400).json({ 
      error: 'Missing or invalid assignmentId, term, email, or ifFinished (boolean) in request body.' 
    });
  }
  
  try {
    const studentAssignment = await StudentAssignment.findOne({
      where: {
        email: email,
        term: term,
        assignmentId: assignmentId
      }
    });

    if (!studentAssignment) {
      return res.status(404).json({ 
        error: 'Assignment not found for this student in the specified term.' 
      });
    }

    await studentAssignment.update({
      ifFinished: ifFinished
    });

    res.json({
      message: `Assignment ${ifFinished ? 'marked as finished' : 'marked as unfinished'}`,
      assignment: {
        assignmentId: studentAssignment.assignmentId,
        email: studentAssignment.email,
        term: studentAssignment.term,
        ifFinished: studentAssignment.ifFinished,
        ifScheduled: studentAssignment.ifScheduled
      }
    });
  } catch (err) {
    res.status(500).json({ 
      error: 'Failed to update assignment status', 
      details: err.message 
    });
  }
};


