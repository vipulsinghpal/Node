const request = require('supertest');
const app = require('../src/app');
const store = require('../src/store/inMemoryStore');

beforeEach(() => store.resetStore());

// Helper: register a user and return token + user
async function registerUser(name, email, password = 'password123') {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name, email, password });
  return { token: res.body.data.token, user: res.body.data.user };
}

describe('Projects - Create', () => {
  it('should create a project for an authenticated user', async () => {
    const { token } = await registerUser('Alice', 'alice@example.com');

    const res = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'My Project', key: 'MP', description: 'A test project' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('id');
    expect(res.body.data.name).toBe('My Project');
    expect(res.body.data.key).toBe('MP');
  });

  it('should return 400 if name or key is missing', async () => {
    const { token } = await registerUser('Alice', 'alice@example.com');

    const res = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'No Key Project' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('should return 401 without auth token', async () => {
    const res = await request(app)
      .post('/api/projects')
      .send({ name: 'Test', key: 'TST' });

    expect(res.status).toBe(401);
  });
});

describe('Projects - List', () => {
  it('should list only projects the user is a member of', async () => {
    const { token: aliceToken } = await registerUser('Alice', 'alice@example.com');
    const { token: bobToken } = await registerUser('Bob', 'bob@example.com');

    // Alice creates 2 projects
    await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ name: 'Alice Project 1', key: 'AP1' });
    await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ name: 'Alice Project 2', key: 'AP2' });

    // Bob creates 1 project
    await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${bobToken}`)
      .send({ name: 'Bob Project', key: 'BP1' });

    const aliceRes = await request(app)
      .get('/api/projects')
      .set('Authorization', `Bearer ${aliceToken}`);

    expect(aliceRes.status).toBe(200);
    expect(aliceRes.body.data).toHaveLength(2);

    const bobRes = await request(app)
      .get('/api/projects')
      .set('Authorization', `Bearer ${bobToken}`);

    expect(bobRes.status).toBe(200);
    expect(bobRes.body.data).toHaveLength(1);
  });
});

describe('Projects - Get single project', () => {
  it('should get a project by id for a member', async () => {
    const { token } = await registerUser('Alice', 'alice@example.com');

    const createRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Test Project', key: 'TP1' });

    const projectId = createRes.body.data.id;

    const res = await request(app)
      .get(`/api/projects/${projectId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(projectId);
  });

  it('should return 403 for a non-member', async () => {
    const { token: aliceToken } = await registerUser('Alice', 'alice@example.com');
    const { token: bobToken } = await registerUser('Bob', 'bob@example.com');

    const createRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ name: 'Alice Only', key: 'AO1' });

    const projectId = createRes.body.data.id;

    const res = await request(app)
      .get(`/api/projects/${projectId}`)
      .set('Authorization', `Bearer ${bobToken}`);

    expect(res.status).toBe(403);
  });

  it('should return 404 for non-existent project', async () => {
    const { token } = await registerUser('Alice', 'alice@example.com');

    const res = await request(app)
      .get('/api/projects/nonexistent-id')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
  });
});

describe('Projects - Add Member', () => {
  it('should allow owner to add a member by email', async () => {
    const { token: aliceToken } = await registerUser('Alice', 'alice@example.com');
    await registerUser('Bob', 'bob@example.com');

    const createRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ name: 'Team Project', key: 'TMP' });

    const projectId = createRes.body.data.id;

    const res = await request(app)
      .post(`/api/projects/${projectId}/members`)
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ email: 'bob@example.com' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.memberIds).toHaveLength(2);
  });

  it('should return 404 if user to add does not exist', async () => {
    const { token: aliceToken } = await registerUser('Alice', 'alice@example.com');

    const createRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ name: 'Team Project', key: 'TMP' });

    const projectId = createRes.body.data.id;

    const res = await request(app)
      .post(`/api/projects/${projectId}/members`)
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ email: 'nobody@example.com' });

    expect(res.status).toBe(404);
  });

  it('should allow new member to see the project in their list', async () => {
    const { token: aliceToken } = await registerUser('Alice', 'alice@example.com');
    const { token: bobToken } = await registerUser('Bob', 'bob@example.com');

    const createRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ name: 'Shared Project', key: 'SHP' });

    const projectId = createRes.body.data.id;

    // Before adding Bob
    const beforeRes = await request(app)
      .get('/api/projects')
      .set('Authorization', `Bearer ${bobToken}`);
    expect(beforeRes.body.data).toHaveLength(0);

    // Add Bob
    await request(app)
      .post(`/api/projects/${projectId}/members`)
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ email: 'bob@example.com' });

    // After adding Bob
    const afterRes = await request(app)
      .get('/api/projects')
      .set('Authorization', `Bearer ${bobToken}`);
    expect(afterRes.body.data).toHaveLength(1);
  });
});

describe('Projects - Issues (board)', () => {
  it('should create and list issues for a project', async () => {
    const { token } = await registerUser('Alice', 'alice@example.com');

    const createRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Board Project', key: 'BRD' });

    const projectId = createRes.body.data.id;

    // Create issues
    await request(app)
      .post(`/api/projects/${projectId}/issues`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Issue 1', status: 'todo', type: 'task', priority: 'high' });

    await request(app)
      .post(`/api/projects/${projectId}/issues`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Issue 2', status: 'in-progress', type: 'bug', priority: 'critical' });

    const res = await request(app)
      .get(`/api/projects/${projectId}/issues`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(2);
  });

  it('should update an issue status', async () => {
    const { token } = await registerUser('Alice', 'alice@example.com');

    const createRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Update Project', key: 'UPD' });

    const projectId = createRes.body.data.id;

    const issueRes = await request(app)
      .post(`/api/projects/${projectId}/issues`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Fix bug', status: 'todo' });

    const issueId = issueRes.body.data.id;

    const updateRes = await request(app)
      .put(`/api/issues/${issueId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'in-review' });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.status).toBe('in-review');
  });

  it('should add a comment to an issue', async () => {
    const { token } = await registerUser('Alice', 'alice@example.com');

    const createRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Comment Project', key: 'CMT' });

    const projectId = createRes.body.data.id;

    const issueRes = await request(app)
      .post(`/api/projects/${projectId}/issues`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Needs discussion' });

    const issueId = issueRes.body.data.id;

    const commentRes = await request(app)
      .post(`/api/issues/${issueId}/comments`)
      .set('Authorization', `Bearer ${token}`)
      .send({ text: 'This looks good to me!' });

    expect(commentRes.status).toBe(201);
    expect(commentRes.body.data.text).toBe('This looks good to me!');
  });
});
