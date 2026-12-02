import crypto from 'crypto';
import adminClient from './insforgeClient.js';

const dbClient = adminClient.database;

function initials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(p => p[0]?.toUpperCase() || '')
    .join('') || 'ST';
}

function hashOtp(code) {
  return crypto.createHash('sha256').update(String(code)).digest('hex');
}

function assertOk(res, context) {
  if (res.error) {
    throw new Error(`${context}: ${res.error.message || JSON.stringify(res.error)}`);
  }
  return res.data;
}

/**
 * Hydrate full user records from users + profiles + skills + interests
 */
async function hydrateUsers(userRows) {
  if (!userRows || userRows.length === 0) return [];
  const userIds = userRows.map(u => u.id);

  const [profilesRes, skillsRes, interestsRes, ideasRes, membersRes] = await Promise.all([
    dbClient.from('profiles').select('*').in('user_id', userIds),
    dbClient.from('student_skills').select('user_id, skill').in('user_id', userIds),
    dbClient.from('student_interests').select('user_id, interest').in('user_id', userIds),
    dbClient.from('ideas').select('author_id').in('author_id', userIds).eq('is_archived', false),
    dbClient.from('project_members').select('user_id').in('user_id', userIds)
  ]);

  const profilesMap = new Map((profilesRes.data || []).map(p => [p.user_id, p]));
  const skillsMap = new Map();
  for (const row of skillsRes.data || []) {
    if (!skillsMap.has(row.user_id)) skillsMap.set(row.user_id, []);
    skillsMap.get(row.user_id).push(row.skill);
  }
  const interestsMap = new Map();
  for (const row of interestsRes.data || []) {
    if (!interestsMap.has(row.user_id)) interestsMap.set(row.user_id, []);
    interestsMap.get(row.user_id).push(row.interest);
  }
  const ideaCounts = new Map();
  for (const row of ideasRes.data || []) {
    ideaCounts.set(row.author_id, (ideaCounts.get(row.author_id) || 0) + 1);
  }
  const projectCounts = new Map();
  for (const row of membersRes.data || []) {
    projectCounts.set(row.user_id, (projectCounts.get(row.user_id) || 0) + 1);
  }

  return userRows.map(u => {
    const p = profilesMap.get(u.id) || {};
    const fullName = p.full_name || u.email.split('@')[0];
    return {
      id: u.id,
      email: u.email,
      phone: u.phone,
      phoneCountryCode: u.phone_country_code || '+91',
      passwordHash: u.password_hash,
      role: u.role || 'student',
      isEmailVerified: !!u.is_email_verified,
      isPhoneVerified: !!u.is_phone_verified,
      isActive: u.is_active !== false,
      isSuspended: !!u.is_suspended,
      name: fullName,
      username: p.username || u.email.split('@')[0],
      course: p.course || 'Computer Science & Engineering',
      year: p.academic_year || '1st Year',
      bio: p.bio || '',
      avatar: initials(fullName),
      avatarUrl: p.avatar_url || null,
      avatarKey: p.avatar_key || null,
      skills: skillsMap.get(u.id) || [],
      interests: interestsMap.get(u.id) || [],
      stats: {
        ideasPosted: ideaCounts.get(u.id) || 0,
        projectsJoined: projectCounts.get(u.id) || 0,
        karma: p.karma_points ?? 50
      },
      createdAt: u.created_at
    };
  });
}

function getSafeUser(user, includePrivate = false) {
  if (!user) return null;
  const safe = {
    id: user.id,
    name: user.name,
    username: user.username,
    course: user.course,
    year: user.year,
    bio: user.bio,
    avatar: user.avatar || initials(user.name),
    avatarUrl: user.avatarUrl || null,
    skills: user.skills || [],
    interests: user.interests || [],
    role: user.role || 'student',
    isEmailVerified: !!user.isEmailVerified,
    isPhoneVerified: !!user.isPhoneVerified,
    isSuspended: !!user.isSuspended,
    stats: user.stats || { ideasPosted: 0, projectsJoined: 0, karma: 50 },
    createdAt: user.createdAt
  };
  if (includePrivate) {
    safe.email = user.email;
    safe.phone = user.phone;
    safe.phoneCountryCode = user.phoneCountryCode;
  }
  return safe;
}

async function getUsers() {
  const rows = assertOk(
    await dbClient.from('users').select('*').order('created_at', { ascending: false }),
    'getUsers'
  );
  return hydrateUsers(rows);
}

async function getUserById(id) {
  if (!id) return null;
  const rows = assertOk(
    await dbClient.from('users').select('*').eq('id', id).limit(1),
    'getUserById'
  );
  if (!rows || rows.length === 0) return null;
  const hydrated = await hydrateUsers(rows);
  return hydrated[0] || null;
}

async function getUserByEmail(email) {
  if (!email) return null;
  const rows = assertOk(
    await dbClient.from('users').select('*').eq('email', email.trim().toLowerCase()).limit(1),
    'getUserByEmail'
  );
  if (!rows || rows.length === 0) return null;
  const hydrated = await hydrateUsers(rows);
  return hydrated[0] || null;
}

async function getUserByPhone(phone) {
  if (!phone) return null;
  const clean = phone.trim().replace(/[\s-]/g, '');
  const rows = assertOk(
    await dbClient.from('users').select('*').eq('phone', clean).limit(1),
    'getUserByPhone'
  );
  if (!rows || rows.length === 0) return null;
  const hydrated = await hydrateUsers(rows);
  return hydrated[0] || null;
}

async function getUserByUsername(username) {
  if (!username) return null;
  const clean = username.trim().toLowerCase();
  const profiles = assertOk(
    await dbClient.from('profiles').select('user_id').eq('username', clean).limit(1),
    'getUserByUsername'
  );
  if (!profiles || profiles.length === 0) return null;
  return getUserById(profiles[0].user_id);
}

async function createUser(data) {
  const userRows = assertOk(
    await dbClient
      .from('users')
      .insert([{
        email: data.email.trim().toLowerCase(),
        phone: data.phone.trim().replace(/[\s-]/g, ''),
        phone_country_code: data.phoneCountryCode || '+91',
        password_hash: data.passwordHash,
        role: data.role || 'student',
        is_email_verified: !!data.isEmailVerified,
        is_phone_verified: !!data.isPhoneVerified,
        is_active: true,
        is_suspended: false
      }])
      .select(),
    'createUser'
  );
  const userRow = userRows[0];

  assertOk(
    await dbClient.from('profiles').insert([{
      user_id: userRow.id,
      full_name: data.name.trim(),
      username: data.username.trim().toLowerCase(),
      course: data.course,
      academic_year: data.year || '1st Year',
      bio: data.bio || 'AIET Mijar student building innovative projects on IDEON.',
      avatar_url: data.avatarUrl || null,
      avatar_key: data.avatarKey || null,
      karma_points: 50
    }]).select(),
    'createProfile'
  );

  if (Array.isArray(data.skills) && data.skills.length > 0) {
    await dbClient.from('student_skills').insert(
      data.skills.map(skill => ({ user_id: userRow.id, skill }))
    );
  }
  if (Array.isArray(data.interests) && data.interests.length > 0) {
    await dbClient.from('student_interests').insert(
      data.interests.map(interest => ({ user_id: userRow.id, interest }))
    );
  }

  return getUserById(userRow.id);
}

async function updateUser(userId, updates) {
  const userUpdates = {};
  if (updates.passwordHash !== undefined) userUpdates.password_hash = updates.passwordHash;
  if (updates.isSuspended !== undefined) userUpdates.is_suspended = !!updates.isSuspended;
  if (updates.isEmailVerified !== undefined) userUpdates.is_email_verified = !!updates.isEmailVerified;
  if (updates.isPhoneVerified !== undefined) userUpdates.is_phone_verified = !!updates.isPhoneVerified;
  if (updates.role !== undefined) userUpdates.role = updates.role;

  if (Object.keys(userUpdates).length > 0) {
    userUpdates.updated_at = new Date().toISOString();
    assertOk(await dbClient.from('users').update(userUpdates).eq('id', userId), 'updateUser');
  }

  const profileUpdates = {};
  if (updates.name !== undefined) profileUpdates.full_name = updates.name;
  if (updates.bio !== undefined) profileUpdates.bio = updates.bio;
  if (updates.course !== undefined) profileUpdates.course = updates.course;
  if (updates.year !== undefined) profileUpdates.academic_year = updates.year;
  if (updates.avatarUrl !== undefined) profileUpdates.avatar_url = updates.avatarUrl;
  if (updates.avatarKey !== undefined) profileUpdates.avatar_key = updates.avatarKey;

  if (Object.keys(profileUpdates).length > 0) {
    profileUpdates.updated_at = new Date().toISOString();
    assertOk(await dbClient.from('profiles').update(profileUpdates).eq('user_id', userId), 'updateProfile');
  }

  if (Array.isArray(updates.skills)) {
    await dbClient.from('student_skills').delete().eq('user_id', userId);
    const cleanSkills = [...new Set(updates.skills.map(s => s.trim()).filter(Boolean))];
    if (cleanSkills.length > 0) {
      await dbClient.from('student_skills').insert(cleanSkills.map(skill => ({ user_id: userId, skill })));
    }
  }

  if (Array.isArray(updates.interests)) {
    await dbClient.from('student_interests').delete().eq('user_id', userId);
    const cleanInterests = [...new Set(updates.interests.map(i => i.trim()).filter(Boolean))];
    if (cleanInterests.length > 0) {
      await dbClient.from('student_interests').insert(cleanInterests.map(interest => ({ user_id: userId, interest })));
    }
  }

  return getUserById(userId);
}

// ============================================================================
// COURSES
// ============================================================================
async function getCourses() {
  return assertOk(
    await dbClient.from('courses').select('*').order('name', { ascending: true }),
    'getCourses'
  );
}

// ============================================================================
// IDEAS
// ============================================================================
async function hydrateIdeas(ideaRows) {
  if (!ideaRows || ideaRows.length === 0) return [];
  const ideaIds = ideaRows.map(i => i.id);
  const authorIds = [...new Set(ideaRows.map(i => i.author_id))];

  const [
    tagsRes,
    skillsRes,
    likesRes,
    bookmarksRes,
    commentsRes,
    reqsRes,
    projectsRes,
    profilesRes
  ] = await Promise.all([
    dbClient.from('idea_tags').select('idea_id, tag').in('idea_id', ideaIds),
    dbClient.from('idea_skills_needed').select('idea_id, skill').in('idea_id', ideaIds),
    dbClient.from('idea_likes').select('idea_id, user_id').in('idea_id', ideaIds),
    dbClient.from('saved_ideas').select('idea_id, user_id').in('idea_id', ideaIds),
    dbClient.from('comments').select('*').in('idea_id', ideaIds).order('created_at', { ascending: true }),
    dbClient.from('collaboration_requests').select('*').in('idea_id', ideaIds).order('created_at', { ascending: false }),
    dbClient.from('projects').select('id, idea_id').in('idea_id', ideaIds),
    dbClient.from('profiles').select('user_id, full_name, username, avatar_url, course, academic_year').in('user_id', authorIds)
  ]);

  // Also fetch profiles for commenters and applicants
  const extraUserIds = new Set(authorIds);
  for (const c of commentsRes.data || []) extraUserIds.add(c.author_id);
  for (const r of reqsRes.data || []) extraUserIds.add(r.applicant_id);

  let allProfilesMap = new Map((profilesRes.data || []).map(p => [p.user_id, p]));
  const missingIds = [...extraUserIds].filter(id => !allProfilesMap.has(id));
  if (missingIds.length > 0) {
    const extraProfiles = await dbClient
      .from('profiles')
      .select('user_id, full_name, username, avatar_url, course, academic_year')
      .in('user_id', missingIds);
    for (const p of extraProfiles.data || []) {
      allProfilesMap.set(p.user_id, p);
    }
  }

  const tagsMap = new Map();
  for (const row of tagsRes.data || []) {
    if (!tagsMap.has(row.idea_id)) tagsMap.set(row.idea_id, []);
    tagsMap.get(row.idea_id).push(row.tag);
  }
  const skillsMap = new Map();
  for (const row of skillsRes.data || []) {
    if (!skillsMap.has(row.idea_id)) skillsMap.set(row.idea_id, []);
    skillsMap.get(row.idea_id).push(row.skill);
  }
  const likesMap = new Map();
  for (const row of likesRes.data || []) {
    if (!likesMap.has(row.idea_id)) likesMap.set(row.idea_id, []);
    likesMap.get(row.idea_id).push(row.user_id);
  }
  const bookmarksMap = new Map();
  for (const row of bookmarksRes.data || []) {
    if (!bookmarksMap.has(row.idea_id)) bookmarksMap.set(row.idea_id, []);
    bookmarksMap.get(row.idea_id).push(row.user_id);
  }
  const commentsMap = new Map();
  for (const c of commentsRes.data || []) {
    const cp = allProfilesMap.get(c.author_id) || {};
    if (!commentsMap.has(c.idea_id)) commentsMap.set(c.idea_id, []);
    commentsMap.get(c.idea_id).push({
      id: c.id,
      ideaId: c.idea_id,
      authorId: c.author_id,
      authorName: cp.full_name || 'AIET Student',
      authorUsername: cp.username || 'student',
      authorAvatar: initials(cp.full_name || 'ST'),
      authorAvatarUrl: cp.avatar_url || null,
      text: c.text,
      createdAt: c.created_at
    });
  }
  const reqsMap = new Map();
  for (const r of reqsRes.data || []) {
    const rp = allProfilesMap.get(r.applicant_id) || {};
    if (!reqsMap.has(r.idea_id)) reqsMap.set(r.idea_id, []);
    reqsMap.get(r.idea_id).push({
      id: r.id,
      ideaId: r.idea_id,
      applicantId: r.applicant_id,
      applicantName: rp.full_name || 'AIET Student',
      applicantUsername: rp.username || 'student',
      applicantAvatar: initials(rp.full_name || 'ST'),
      applicantAvatarUrl: rp.avatar_url || null,
      applicantCourse: rp.course || '',
      role: r.role,
      message: r.message,
      status: r.status,
      createdAt: r.created_at
    });
  }
  const projectMap = new Map((projectsRes.data || []).map(p => [p.idea_id, p.id]));

  return ideaRows.map(i => {
    const ap = allProfilesMap.get(i.author_id) || {};
    const likedBy = likesMap.get(i.id) || [];
    const bookmarkedBy = bookmarksMap.get(i.id) || [];
    const wsId = projectMap.get(i.id) || null;
    return {
      id: i.id,
      authorId: i.author_id,
      authorName: ap.full_name || 'AIET Student',
      authorUsername: ap.username || 'student',
      authorAvatar: initials(ap.full_name || 'ST'),
      authorAvatarUrl: ap.avatar_url || null,
      authorCourse: ap.course || i.course,
      authorYear: ap.academic_year || '',
      title: i.title,
      problem: i.problem,
      solution: i.solution,
      description: i.description || '',
      course: i.course,
      category: i.category || 'Technology',
      stage: i.stage || 'Initial idea',
      lookingForCollaborators: i.looking_for_collaborators !== false,
      collaboratorsNeededDesc: i.collaborators_needed_desc || '',
      tags: tagsMap.get(i.id) || [],
      skillsNeeded: skillsMap.get(i.id) || [],
      likesCount: likedBy.length,
      likedBy,
      bookmarksCount: bookmarkedBy.length,
      bookmarkedBy,
      viewsCount: i.views_count || 0,
      hasWorkspace: !!wsId,
      workspaceId: wsId,
      comments: commentsMap.get(i.id) || [],
      joinRequests: reqsMap.get(i.id) || [],
      createdAt: i.created_at,
      updatedAt: i.updated_at
    };
  });
}

async function getIdeas() {
  const rows = assertOk(
    await dbClient
      .from('ideas')
      .select('*')
      .eq('is_archived', false)
      .order('created_at', { ascending: false })
      .limit(100),
    'getIdeas'
  );
  return hydrateIdeas(rows);
}

async function getIdeaById(id) {
  if (!id) return null;
  const rows = assertOk(
    await dbClient.from('ideas').select('*').eq('id', id).eq('is_archived', false).limit(1),
    'getIdeaById'
  );
  if (!rows || rows.length === 0) return null;
  const hydrated = await hydrateIdeas(rows);
  return hydrated[0] || null;
}

async function createIdea(data) {
  const ideaRows = assertOk(
    await dbClient
      .from('ideas')
      .insert([{
        author_id: data.authorId,
        title: data.title,
        problem: data.problem,
        solution: data.solution,
        description: data.description || '',
        course: data.course,
        category: data.category || 'Technology',
        stage: data.stage || 'Initial idea',
        looking_for_collaborators: data.lookingForCollaborators !== false,
        collaborators_needed_desc: data.collaboratorsNeededDesc || ''
      }])
      .select(),
    'createIdea'
  );
  const ideaRow = ideaRows[0];

  const cleanTags = [...new Set((data.tags || []).map(t => t.replace(/^#/, '').trim()).filter(Boolean))];
  if (cleanTags.length > 0) {
    await dbClient.from('idea_tags').insert(cleanTags.map(tag => ({ idea_id: ideaRow.id, tag })));
  }

  const cleanSkills = [...new Set((data.skillsNeeded || []).map(s => s.trim()).filter(Boolean))];
  if (cleanSkills.length > 0) {
    await dbClient.from('idea_skills_needed').insert(cleanSkills.map(skill => ({ idea_id: ideaRow.id, skill })));
  }

  // Create associated Project Workspace
  const wsRows = assertOk(
    await dbClient
      .from('projects')
      .insert([{
        idea_id: ideaRow.id,
        lead_user_id: data.authorId,
        title: data.title,
        description: data.solution,
        course: data.course,
        stage: data.stage || 'Initial idea'
      }])
      .select(),
    'createProjectWorkspace'
  );
  const wsRow = wsRows[0];

  await dbClient.from('project_members').insert([{
    project_id: wsRow.id,
    user_id: data.authorId,
    role: 'Project Lead'
  }]);

  const idea = await getIdeaById(ideaRow.id);
  const workspace = await getWorkspaceById(wsRow.id);
  return { idea, workspace };
}

async function updateIdea(ideaId, userId, updates, isAdmin = false) {
  const existing = await getIdeaById(ideaId);
  if (!existing) return null;
  if (existing.authorId !== userId && !isAdmin) {
    throw new Error('Unauthorized to edit this idea.');
  }

  const patch = { updated_at: new Date().toISOString() };
  if (updates.title !== undefined) patch.title = updates.title.trim();
  if (updates.problem !== undefined) patch.problem = updates.problem.trim();
  if (updates.solution !== undefined) patch.solution = updates.solution.trim();
  if (updates.description !== undefined) patch.description = updates.description.trim();
  if (updates.course !== undefined) patch.course = updates.course;
  if (updates.category !== undefined) patch.category = updates.category;
  if (updates.stage !== undefined) patch.stage = updates.stage;
  if (updates.lookingForCollaborators !== undefined) patch.looking_for_collaborators = !!updates.lookingForCollaborators;
  if (updates.collaboratorsNeededDesc !== undefined) patch.collaborators_needed_desc = updates.collaboratorsNeededDesc.trim();

  assertOk(await dbClient.from('ideas').update(patch).eq('id', ideaId), 'updateIdea');

  if (Array.isArray(updates.tags)) {
    await dbClient.from('idea_tags').delete().eq('idea_id', ideaId);
    const cleanTags = [...new Set(updates.tags.map(t => t.replace(/^#/, '').trim()).filter(Boolean))];
    if (cleanTags.length > 0) {
      await dbClient.from('idea_tags').insert(cleanTags.map(tag => ({ idea_id: ideaId, tag })));
    }
  }

  if (Array.isArray(updates.skillsNeeded)) {
    await dbClient.from('idea_skills_needed').delete().eq('idea_id', ideaId);
    const cleanSkills = [...new Set(updates.skillsNeeded.map(s => s.trim()).filter(Boolean))];
    if (cleanSkills.length > 0) {
      await dbClient.from('idea_skills_needed').insert(cleanSkills.map(skill => ({ idea_id: ideaId, skill })));
    }
  }

  return getIdeaById(ideaId);
}

async function deleteIdea(ideaId, userId, isAdmin = false) {
  const existing = await getIdeaById(ideaId);
  if (!existing) return false;
  if (existing.authorId !== userId && !isAdmin) {
    throw new Error('Unauthorized to delete this idea.');
  }
  assertOk(await dbClient.from('ideas').update({ is_archived: true }).eq('id', ideaId), 'deleteIdea');
  return true;
}

async function toggleLike(ideaId, userId) {
  const idea = await getIdeaById(ideaId);
  if (!idea) return null;

  const existing = await dbClient
    .from('idea_likes')
    .select('id')
    .eq('idea_id', ideaId)
    .eq('user_id', userId)
    .limit(1);

  let liked = false;
  if (existing.data && existing.data.length > 0) {
    await dbClient.from('idea_likes').delete().eq('idea_id', ideaId).eq('user_id', userId);
    liked = false;
  } else {
    await dbClient.from('idea_likes').insert([{ idea_id: ideaId, user_id: userId }]);
    liked = true;
  }

  const countRes = await dbClient.from('idea_likes').select('id').eq('idea_id', ideaId);
  const likesCount = (countRes.data || []).length;
  await dbClient.from('ideas').update({ likes_count: likesCount }).eq('id', ideaId);

  return { liked, likesCount };
}

async function toggleBookmark(ideaId, userId) {
  const idea = await getIdeaById(ideaId);
  if (!idea) return null;

  const existing = await dbClient
    .from('saved_ideas')
    .select('id')
    .eq('idea_id', ideaId)
    .eq('user_id', userId)
    .limit(1);

  let bookmarked = false;
  if (existing.data && existing.data.length > 0) {
    await dbClient.from('saved_ideas').delete().eq('idea_id', ideaId).eq('user_id', userId);
    bookmarked = false;
  } else {
    await dbClient.from('saved_ideas').insert([{ idea_id: ideaId, user_id: userId }]);
    bookmarked = true;
  }

  const countRes = await dbClient.from('saved_ideas').select('id').eq('idea_id', ideaId);
  const bookmarksCount = (countRes.data || []).length;
  await dbClient.from('ideas').update({ bookmarks_count: bookmarksCount }).eq('id', ideaId);

  return { bookmarked, bookmarksCount };
}

async function addComment(ideaId, userId, text) {
  const idea = await getIdeaById(ideaId);
  if (!idea) return null;
  const user = await getUserById(userId);
  if (!user) return null;

  const rows = assertOk(
    await dbClient
      .from('comments')
      .insert([{ idea_id: ideaId, author_id: userId, text: text.trim() }])
      .select(),
    'addComment'
  );
  const c = rows[0];
  return {
    id: c.id,
    ideaId: c.idea_id,
    authorId: c.author_id,
    authorName: user.name,
    authorUsername: user.username,
    authorAvatar: user.avatar,
    authorAvatarUrl: user.avatarUrl,
    text: c.text,
    createdAt: c.created_at
  };
}

// ============================================================================
// COLLABORATION & WORKSPACES
// ============================================================================
async function createCollaborationRequest(ideaId, applicantId, { role, message }) {
  const existing = await dbClient
    .from('collaboration_requests')
    .select('id, status')
    .eq('idea_id', ideaId)
    .eq('applicant_id', applicantId)
    .limit(1);

  if (existing.data && existing.data.length > 0) {
    throw new Error('You have already submitted a collaboration request for this idea.');
  }

  const rows = assertOk(
    await dbClient
      .from('collaboration_requests')
      .insert([{
        idea_id: ideaId,
        applicant_id: applicantId,
        role: role || 'Collaborator',
        message: message?.trim() || 'Interested in collaborating on this project.',
        status: 'pending'
      }])
      .select(),
    'createCollaborationRequest'
  );
  const r = rows[0];
  const user = await getUserById(applicantId);
  return {
    id: r.id,
    ideaId: r.idea_id,
    applicantId: r.applicant_id,
    applicantName: user?.name || 'Student',
    applicantUsername: user?.username || 'student',
    applicantAvatar: user?.avatar || 'ST',
    role: r.role,
    message: r.message,
    status: r.status,
    createdAt: r.created_at
  };
}

async function updateCollaborationRequest(ideaId, requestId, ownerId, decision) {
  const idea = await getIdeaById(ideaId);
  if (!idea) return null;
  if (idea.authorId !== ownerId) {
    throw new Error('Only the idea author can accept or decline collaboration requests.');
  }

  const rows = assertOk(
    await dbClient
      .from('collaboration_requests')
      .update({ status: decision, updated_at: new Date().toISOString() })
      .eq('id', requestId)
      .eq('idea_id', ideaId)
      .select(),
    'updateCollaborationRequest'
  );
  if (!rows || rows.length === 0) return null;
  const updated = rows[0];

  if (decision === 'accepted' && idea.workspaceId) {
    const existingMember = await dbClient
      .from('project_members')
      .select('id')
      .eq('project_id', idea.workspaceId)
      .eq('user_id', updated.applicant_id)
      .limit(1);

    if (!existingMember.data || existingMember.data.length === 0) {
      await dbClient.from('project_members').insert([{
        project_id: idea.workspaceId,
        user_id: updated.applicant_id,
        role: updated.role || 'Collaborator'
      }]);
    }
  }

  return {
    id: updated.id,
    ideaId: updated.idea_id,
    applicantId: updated.applicant_id,
    role: updated.role,
    message: updated.message,
    status: updated.status,
    createdAt: updated.created_at
  };
}

async function hydrateWorkspaces(wsRows) {
  if (!wsRows || wsRows.length === 0) return [];
  const wsIds = wsRows.map(w => w.id);

  const [membersRes, tasksRes, updatesRes, discRes] = await Promise.all([
    dbClient.from('project_members').select('*').in('project_id', wsIds),
    dbClient.from('project_tasks').select('*').in('project_id', wsIds).order('created_at', { ascending: true }),
    dbClient.from('project_updates').select('*').in('project_id', wsIds).order('created_at', { ascending: false }),
    dbClient.from('project_discussions').select('*').in('project_id', wsIds).order('created_at', { ascending: true })
  ]);

  const userIds = new Set(wsRows.map(w => w.lead_user_id));
  for (const m of membersRes.data || []) userIds.add(m.user_id);
  for (const u of updatesRes.data || []) userIds.add(u.author_id);
  for (const d of discRes.data || []) userIds.add(d.author_id);

  const profilesRes = userIds.size > 0
    ? await dbClient.from('profiles').select('user_id, full_name, username, avatar_url, course').in('user_id', [...userIds])
    : { data: [] };
  const pMap = new Map((profilesRes.data || []).map(p => [p.user_id, p]));

  const membersMap = new Map();
  for (const m of membersRes.data || []) {
    const p = pMap.get(m.user_id) || {};
    if (!membersMap.has(m.project_id)) membersMap.set(m.project_id, []);
    membersMap.get(m.project_id).push({
      studentId: m.user_id,
      name: p.full_name || 'AIET Student',
      username: p.username || 'student',
      avatar: initials(p.full_name || 'ST'),
      avatarUrl: p.avatar_url || null,
      course: p.course || '',
      role: m.role,
      joinedAt: m.joined_at
    });
  }

  const tasksMap = new Map();
  for (const t of tasksRes.data || []) {
    if (!tasksMap.has(t.project_id)) tasksMap.set(t.project_id, []);
    tasksMap.get(t.project_id).push({
      id: t.id,
      title: t.title,
      status: t.status,
      priority: t.priority,
      assigneeId: t.assignee_id,
      createdAt: t.created_at
    });
  }

  const updatesMap = new Map();
  for (const u of updatesRes.data || []) {
    const p = pMap.get(u.author_id) || {};
    if (!updatesMap.has(u.project_id)) updatesMap.set(u.project_id, []);
    updatesMap.get(u.project_id).push({
      id: u.id,
      authorId: u.author_id,
      authorName: p.full_name || 'AIET Student',
      authorUsername: p.username || 'student',
      authorAvatar: initials(p.full_name || 'ST'),
      title: u.title,
      content: u.content,
      createdAt: u.created_at
    });
  }

  const discMap = new Map();
  for (const d of discRes.data || []) {
    const p = pMap.get(d.author_id) || {};
    if (!discMap.has(d.project_id)) discMap.set(d.project_id, []);
    discMap.get(d.project_id).push({
      id: d.id,
      authorId: d.author_id,
      authorName: p.full_name || 'AIET Student',
      authorUsername: p.username || 'student',
      authorAvatar: initials(p.full_name || 'ST'),
      authorAvatarUrl: p.avatar_url || null,
      text: d.text,
      createdAt: d.created_at
    });
  }

  return wsRows.map(w => ({
    id: w.id,
    ideaId: w.idea_id,
    leadStudentId: w.lead_user_id,
    title: w.title,
    description: w.description || '',
    course: w.course,
    stage: w.stage,
    repoUrl: w.repo_url || null,
    members: membersMap.get(w.id) || [],
    tasks: tasksMap.get(w.id) || [],
    updates: updatesMap.get(w.id) || [],
    discussions: discMap.get(w.id) || [],
    createdAt: w.created_at
  }));
}

async function getWorkspacesForUser(userId) {
  const memberRows = assertOk(
    await dbClient.from('project_members').select('project_id').eq('user_id', userId),
    'getWorkspacesForUser_members'
  );
  const memberProjectIds = memberRows.map(m => m.project_id);

  // Also include projects led by user or associated with ideas where user has pending/accepted requests
  const leadRows = assertOk(
    await dbClient.from('projects').select('*').eq('lead_user_id', userId),
    'getWorkspacesForUser_lead'
  );

  const allIds = new Set([...memberProjectIds, ...leadRows.map(r => r.id)]);
  if (allIds.size === 0) return [];

  const wsRows = assertOk(
    await dbClient.from('projects').select('*').in('id', [...allIds]).order('created_at', { ascending: false }),
    'getWorkspacesForUser'
  );
  return hydrateWorkspaces(wsRows);
}

async function isProjectMember(projectId, userId) {
  const ws = await dbClient.from('projects').select('id, lead_user_id').eq('id', projectId).limit(1);
  if (!ws.data || ws.data.length === 0) return false;
  if (ws.data[0].lead_user_id === userId) return true;

  const mem = await dbClient
    .from('project_members')
    .select('id')
    .eq('project_id', projectId)
    .eq('user_id', userId)
    .limit(1);
  return !!(mem.data && mem.data.length > 0);
}

async function getWorkspaceById(id) {
  if (!id) return null;
  const rows = assertOk(
    await dbClient.from('projects').select('*').eq('id', id).limit(1),
    'getWorkspaceById'
  );
  if (!rows || rows.length === 0) return null;
  const hydrated = await hydrateWorkspaces(rows);
  return hydrated[0] || null;
}

async function addWorkspaceTask(wsId, { title, priority, assigneeId }, userId) {
  if (!(await isProjectMember(wsId, userId))) {
    throw new Error('Only authorized project members can add tasks.');
  }
  const rows = assertOk(
    await dbClient
      .from('project_tasks')
      .insert([{
        project_id: wsId,
        title: title.trim(),
        status: 'todo',
        priority: priority || 'medium',
        assignee_id: assigneeId || userId
      }])
      .select(),
    'addWorkspaceTask'
  );
  const t = rows[0];
  return {
    id: t.id,
    title: t.title,
    status: t.status,
    priority: t.priority,
    assigneeId: t.assignee_id,
    createdAt: t.created_at
  };
}

async function updateWorkspaceTask(wsId, taskId, status, userId) {
  if (!(await isProjectMember(wsId, userId))) {
    throw new Error('Only authorized project members can update tasks.');
  }
  const rows = assertOk(
    await dbClient
      .from('project_tasks')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', taskId)
      .eq('project_id', wsId)
      .select(),
    'updateWorkspaceTask'
  );
  if (!rows || rows.length === 0) return null;
  const t = rows[0];
  return {
    id: t.id,
    title: t.title,
    status: t.status,
    priority: t.priority,
    assigneeId: t.assignee_id,
    createdAt: t.created_at
  };
}

async function addWorkspaceUpdate(wsId, { title, content }, userId) {
  if (!(await isProjectMember(wsId, userId))) {
    throw new Error('Only authorized project members can post updates.');
  }
  const rows = assertOk(
    await dbClient
      .from('project_updates')
      .insert([{ project_id: wsId, author_id: userId, title: title.trim(), content: content.trim() }])
      .select(),
    'addWorkspaceUpdate'
  );
  const u = rows[0];
  const user = await getUserById(userId);
  return {
    id: u.id,
    authorId: u.author_id,
    authorName: user?.name || 'Student',
    authorUsername: user?.username || 'student',
    authorAvatar: user?.avatar || 'ST',
    title: u.title,
    content: u.content,
    createdAt: u.created_at
  };
}

async function addWorkspaceDiscussion(wsId, text, userId) {
  if (!(await isProjectMember(wsId, userId))) {
    throw new Error('Only authorized project members can post in project discussions.');
  }
  const rows = assertOk(
    await dbClient
      .from('project_discussions')
      .insert([{ project_id: wsId, author_id: userId, text: text.trim() }])
      .select(),
    'addWorkspaceDiscussion'
  );
  const d = rows[0];
  const user = await getUserById(userId);
  return {
    id: d.id,
    authorId: d.author_id,
    authorName: user?.name || 'Student',
    authorUsername: user?.username || 'student',
    authorAvatar: user?.avatar || 'ST',
    authorAvatarUrl: user?.avatarUrl || null,
    text: d.text,
    createdAt: d.created_at
  };
}

// ============================================================================
// MESSAGING
// ============================================================================
async function getConversations(userId) {
  const convs1 = assertOk(
    await dbClient.from('conversations').select('*').eq('user1_id', userId),
    'getConversations_1'
  );
  const convs2 = assertOk(
    await dbClient.from('conversations').select('*').eq('user2_id', userId),
    'getConversations_2'
  );
  const allConvs = [...convs1, ...convs2].sort(
    (a, b) => new Date(b.last_message_at) - new Date(a.last_message_at)
  );
  if (allConvs.length === 0) return [];

  const convIds = allConvs.map(c => c.id);
  const otherUserIds = allConvs.map(c => (c.user1_id === userId ? c.user2_id : c.user1_id));

  const [msgsRes, profilesRes] = await Promise.all([
    dbClient.from('messages').select('*').in('conversation_id', convIds).order('created_at', { ascending: true }),
    dbClient.from('profiles').select('user_id, full_name, username, avatar_url, course').in('user_id', otherUserIds)
  ]);

  const pMap = new Map((profilesRes.data || []).map(p => [p.user_id, p]));
  const msgsMap = new Map();
  for (const m of msgsRes.data || []) {
    if (!msgsMap.has(m.conversation_id)) msgsMap.set(m.conversation_id, []);
    msgsMap.get(m.conversation_id).push({
      id: m.id,
      senderId: m.sender_id,
      receiverId: m.receiver_id,
      text: m.text,
      isRead: m.is_read,
      createdAt: m.created_at
    });
  }

  return allConvs.map(c => {
    const participantId = c.user1_id === userId ? c.user2_id : c.user1_id;
    const p = pMap.get(participantId) || {};
    const messages = msgsMap.get(c.id) || [];
    const unreadCount = messages.filter(m => m.receiverId === userId && !m.isRead).length;
    return {
      id: c.id,
      participantId,
      participantName: p.full_name || 'AIET Student',
      participantUsername: p.username || 'student',
      participantAvatar: initials(p.full_name || 'ST'),
      participantAvatarUrl: p.avatar_url || null,
      participantCourse: p.course || '',
      unreadCount,
      lastMessageAt: c.last_message_at,
      messages
    };
  });
}

async function markMessagesAsRead(convId, userId) {
  // Verify user belongs to conversation
  const conv = await dbClient.from('conversations').select('*').eq('id', convId).limit(1);
  if (!conv.data || conv.data.length === 0) return false;
  const c = conv.data[0];
  if (c.user1_id !== userId && c.user2_id !== userId) {
    throw new Error('Unauthorized access to conversation.');
  }

  await dbClient
    .from('messages')
    .update({ is_read: true })
    .eq('conversation_id', convId)
    .eq('receiver_id', userId)
    .eq('is_read', false);
  return true;
}

async function sendMessage(senderId, receiverId, text) {
  if (senderId === receiverId) {
    throw new Error('You cannot send a private message to yourself.');
  }
  const blockedByReceiver = await dbClient
    .from('blocked_users')
    .select('id')
    .eq('blocker_id', receiverId)
    .eq('blocked_id', senderId)
    .limit(1);
  if (blockedByReceiver.data && blockedByReceiver.data.length > 0) {
    throw new Error('Cannot deliver message because this user has blocked you.');
  }

  const [u1, u2] = [senderId, receiverId].sort();
  let convRes = await dbClient
    .from('conversations')
    .select('*')
    .eq('user1_id', u1)
    .eq('user2_id', u2)
    .limit(1);

  let convId;
  if (convRes.data && convRes.data.length > 0) {
    convId = convRes.data[0].id;
    await dbClient
      .from('conversations')
      .update({ last_message_at: new Date().toISOString() })
      .eq('id', convId);
  } else {
    const created = assertOk(
      await dbClient
        .from('conversations')
        .insert([{ user1_id: u1, user2_id: u2, last_message_at: new Date().toISOString() }])
        .select(),
      'createConversation'
    );
    convId = created[0].id;
  }

  const msgRows = assertOk(
    await dbClient
      .from('messages')
      .insert([{
        conversation_id: convId,
        sender_id: senderId,
        receiver_id: receiverId,
        text: text.trim(),
        is_read: false
      }])
      .select(),
    'sendMessage'
  );
  const m = msgRows[0];
  return {
    id: m.id,
    conversationId: convId,
    senderId: m.sender_id,
    receiverId: m.receiver_id,
    text: m.text,
    isRead: m.is_read,
    createdAt: m.created_at
  };
}

// ============================================================================
// NOTIFICATIONS
// ============================================================================
async function getNotifications(userId) {
  const rows = assertOk(
    await dbClient
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50),
    'getNotifications'
  );
  return rows.map(n => ({
    id: n.id,
    userId: n.user_id,
    senderId: n.sender_id,
    type: n.type,
    title: n.title,
    message: n.message,
    linkTab: n.link_tab,
    linkId: n.link_id,
    read: n.is_read,
    createdAt: n.created_at
  }));
}

async function createNotification({ userId, senderId, type, title, message, linkTab, linkId }) {
  const rows = assertOk(
    await dbClient
      .from('notifications')
      .insert([{
        user_id: userId,
        sender_id: senderId || null,
        type,
        title,
        message,
        link_tab: linkTab || null,
        link_id: linkId ? String(linkId) : null,
        is_read: false
      }])
      .select(),
    'createNotification'
  );
  return rows[0];
}

async function markNotificationAsRead(id, userId) {
  await dbClient
    .from('notifications')
    .update({ is_read: true })
    .eq('id', id)
    .eq('user_id', userId);
  return true;
}

async function markAllNotificationsAsRead(userId) {
  await dbClient
    .from('notifications')
    .update({ is_read: true })
    .eq('user_id', userId)
    .eq('is_read', false);
  return true;
}

// ============================================================================
// SAFETY, REPORTS & BLOCKING
// ============================================================================
async function getBlockedUserIds(userId) {
  const rows = assertOk(
    await dbClient.from('blocked_users').select('blocked_id').eq('blocker_id', userId),
    'getBlockedUserIds'
  );
  return rows.map(r => r.blocked_id);
}

async function blockUser(blockerId, blockedId) {
  if (blockerId === blockedId) throw new Error('You cannot block yourself.');
  const existing = await dbClient
    .from('blocked_users')
    .select('id')
    .eq('blocker_id', blockerId)
    .eq('blocked_id', blockedId)
    .limit(1);
  if (!existing.data || existing.data.length === 0) {
    assertOk(
      await dbClient.from('blocked_users').insert([{ blocker_id: blockerId, blocked_id: blockedId }]),
      'blockUser'
    );
  }
  return true;
}

async function unblockUser(blockerId, blockedId) {
  await dbClient
    .from('blocked_users')
    .delete()
    .eq('blocker_id', blockerId)
    .eq('blocked_id', blockedId);
  return true;
}

async function createReport({ reporterId, targetType, targetId, category, description }) {
  const rows = assertOk(
    await dbClient
      .from('reports')
      .insert([{
        reporter_id: reporterId,
        target_type: targetType,
        target_id: String(targetId),
        category,
        description,
        status: 'pending'
      }])
      .select(),
    'createReport'
  );
  return rows[0];
}

// ============================================================================
// ADMIN & MODERATION
// ============================================================================
async function getAdminMetrics() {
  const [usersRes, ideasRes, projectsRes, reportsRes] = await Promise.all([
    dbClient.from('users').select('id, is_email_verified, is_phone_verified, is_suspended'),
    dbClient.from('ideas').select('id').eq('is_archived', false),
    dbClient.from('projects').select('id'),
    dbClient.from('reports').select('id, status')
  ]);

  const users = usersRes.data || [];
  const reports = reportsRes.data || [];

  return {
    totalStudents: users.length,
    verifiedAccounts: users.filter(u => u.is_email_verified && u.is_phone_verified).length,
    suspendedAccounts: users.filter(u => u.is_suspended).length,
    totalIdeas: (ideasRes.data || []).length,
    totalWorkspaces: (projectsRes.data || []).length,
    pendingReports: reports.filter(r => r.status === 'pending').length,
    totalReports: reports.length
  };
}

async function getReports(status = 'all') {
  let query = dbClient.from('reports').select('*').order('created_at', { ascending: false });
  if (status && status !== 'all') {
    query = query.eq('status', status);
  }
  const rows = assertOk(await query, 'getReports');
  const reporterIds = [...new Set(rows.map(r => r.reporter_id))];
  const profilesRes = reporterIds.length > 0
    ? await dbClient.from('profiles').select('user_id, full_name, username').in('user_id', reporterIds)
    : { data: [] };
  const pMap = new Map((profilesRes.data || []).map(p => [p.user_id, p]));

  return rows.map(r => {
    const rp = pMap.get(r.reporter_id) || {};
    return {
      id: r.id,
      reporterId: r.reporter_id,
      reporterName: rp.full_name || 'Student',
      reporterUsername: rp.username || 'student',
      targetType: r.target_type,
      targetId: r.target_id,
      category: r.category,
      description: r.description,
      status: r.status,
      actionTaken: r.action_taken,
      resolvedBy: r.resolved_by,
      createdAt: r.created_at
    };
  });
}

async function resolveReport(reportId, action, adminId) {
  const rows = assertOk(
    await dbClient
      .from('reports')
      .update({
        status: action === 'dismissed' ? 'dismissed' : 'resolved',
        action_taken: action,
        resolved_by: adminId,
        updated_at: new Date().toISOString()
      })
      .eq('id', reportId)
      .select(),
    'resolveReport'
  );
  if (!rows || rows.length === 0) return null;
  const r = rows[0];
  await logModerationAction({
    adminId,
    actionType: action,
    targetType: r.target_type,
    targetId: r.target_id,
    reason: `Report #${r.id} resolved (${r.category})`
  });
  return {
    id: r.id,
    targetType: r.target_type,
    targetId: r.target_id,
    status: r.status,
    actionTaken: r.action_taken
  };
}

async function logModerationAction({ adminId, actionType, targetType, targetId, reason }) {
  const rows = assertOk(
    await dbClient
      .from('moderation_actions')
      .insert([{
        admin_id: adminId,
        action_type: actionType,
        target_type: targetType,
        target_id: String(targetId),
        reason
      }])
      .select(),
    'logModerationAction'
  );
  return rows[0];
}

async function getModerationActions() {
  const rows = assertOk(
    await dbClient.from('moderation_actions').select('*').order('created_at', { ascending: false }).limit(50),
    'getModerationActions'
  );
  return rows.map(a => ({
    id: a.id,
    adminId: a.admin_id,
    actionType: a.action_type,
    targetType: a.target_type,
    targetId: a.target_id,
    reason: a.reason,
    createdAt: a.created_at
  }));
}

// ============================================================================
// OTPs (Persistent PostgreSQL Table)
// ============================================================================
async function saveOtp(destination, channel, code) {
  const cleanDest = destination.trim().toLowerCase();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

  // Invalidate previous unverified OTPs for this destination + channel
  await dbClient
    .from('otps')
    .delete()
    .eq('destination', cleanDest)
    .eq('channel', channel)
    .eq('is_verified', false);

  assertOk(
    await dbClient.from('otps').insert([{
      destination: cleanDest,
      channel,
      code_hash: hashOtp(code),
      attempts: 0,
      max_attempts: 5,
      expires_at: expiresAt,
      is_verified: false
    }]),
    'saveOtp'
  );
}

async function verifyOtpRecord(destination, channel, code) {
  const cleanDest = destination.trim().toLowerCase();
  const rows = assertOk(
    await dbClient
      .from('otps')
      .select('*')
      .eq('destination', cleanDest)
      .eq('channel', channel)
      .eq('is_verified', false)
      .order('created_at', { ascending: false })
      .limit(1),
    'verifyOtpRecord'
  );

  if (!rows || rows.length === 0) {
    return { success: false, message: 'No active verification code found. Please request a new code.' };
  }

  const record = rows[0];
  if (new Date(record.expires_at).getTime() < Date.now()) {
    return { success: false, message: 'Verification code has expired. Please request a new code.' };
  }

  if (record.attempts >= record.max_attempts) {
    return { success: false, message: 'Maximum verification attempts exceeded. Please request a new code.' };
  }

  if (hashOtp(code.trim()) !== record.code_hash) {
    await dbClient
      .from('otps')
      .update({ attempts: record.attempts + 1 })
      .eq('id', record.id);
    const remaining = record.max_attempts - (record.attempts + 1);
    return {
      success: false,
      message: remaining > 0
        ? `Invalid verification code. ${remaining} attempts remaining.`
        : 'Maximum attempts reached. Please request a new code.'
    };
  }

  await dbClient.from('otps').update({ is_verified: true }).eq('id', record.id);
  return { success: true };
}

export default {
  getSafeUser,
  getUsers,
  getUserById,
  getUserByEmail,
  getUserByPhone,
  getUserByUsername,
  createUser,
  updateUser,
  getCourses,
  getIdeas,
  getIdeaById,
  createIdea,
  updateIdea,
  deleteIdea,
  toggleLike,
  toggleBookmark,
  addComment,
  createCollaborationRequest,
  updateCollaborationRequest,
  getWorkspacesForUser,
  getWorkspaceById,
  isProjectMember,
  addWorkspaceTask,
  updateWorkspaceTask,
  addWorkspaceUpdate,
  addWorkspaceDiscussion,
  getConversations,
  markMessagesAsRead,
  sendMessage,
  getNotifications,
  createNotification,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  getBlockedUserIds,
  blockUser,
  unblockUser,
  createReport,
  getAdminMetrics,
  getReports,
  resolveReport,
  logModerationAction,
  getModerationActions,
  saveOtp,
  verifyOtpRecord
};
