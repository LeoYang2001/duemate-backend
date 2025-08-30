import fetch from 'node-fetch';

export async function getAssignmentsFromCloud(apiKey, baseUrl, courseId) {
  if (!apiKey || !baseUrl || !courseId) {
    throw new Error('Missing apiKey, baseUrl, or courseId parameter.');
  }
  
  try {
    const url = `${baseUrl}/courses/${courseId}/assignments?per_page=100`;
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
    return data;
  } catch (err) {
    throw new Error(`Failed to fetch assignments: ${err.message}`);
  }
}
