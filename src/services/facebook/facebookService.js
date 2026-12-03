const bizSdk = require("facebook-nodejs-business-sdk");

const { FacebookAdsApi, AdAccount, Campaign, Page, Post, Comment } = bizSdk;

// Initialize separate API clients to avoid token collisions between User/System and Page tokens
const userAccessToken = process.env.FB_USER_ACCESS_TOKEN;
const pageAccessToken = process.env.FB_PAGE_ACCESS_TOKEN;
const defaultPageId = process.env.FB_PAGE_ID;
const defaultAdAccountId = process.env.FB_AD_ACCOUNT_ID;

const adsApi = new FacebookAdsApi(userAccessToken);
const pageApi = new FacebookAdsApi(pageAccessToken);

// Optional: Enable debug logging in development
if (process.env.NODE_ENV === "development") {
  adsApi.setDebug(true);
  pageApi.setDebug(true);
}

// ==========================================
// 1. AD CAMPAIGNS
// ==========================================

async function getCampaigns(adAccountId = defaultAdAccountId) {
  const account = new AdAccount(adAccountId, null, null, adsApi);
  const fields = [
    Campaign.Fields.id,
    Campaign.Fields.name,
    Campaign.Fields.status,
  ];
  const params = { effective_status: ["ACTIVE", "PAUSED"] };

  const campaigns = await account.getCampaigns(fields, params);
  return campaigns.map((c) => ({
    id: c.id,
    name: c.name,
    status: c.status,
  }));
}

async function createCampaign({
  adAccountId = defaultAdAccountId,
  name,
  objective = Campaign.Objective.outcome_traffic,
  status = Campaign.Status.paused,
  specialAdCategories = [],
}) {
  const account = new AdAccount(adAccountId, null, null, adsApi);
  const newCampaign = await account.createCampaign([], {
    [Campaign.Fields.name]: name,
    [Campaign.Fields.objective]: objective,
    [Campaign.Fields.status]: status,
    [Campaign.Fields.special_ad_categories]: specialAdCategories,
  });

  return { id: newCampaign.id };
}

async function updateCampaign(campaignId, updates = {}) {
  const campaign = new Campaign(campaignId, null, null, adsApi);
  const fieldsToUpdate = {};

  // Map friendly keys to official SDK Campaign.Fields constants
  if (updates.name) {
    fieldsToUpdate[Campaign.Fields.name] = updates.name;
  }
  if (updates.status) {
    // e.g., Campaign.Status.active or Campaign.Status.paused
    fieldsToUpdate[Campaign.Fields.status] = updates.status;
  }
  if (updates.dailyBudget) {
    // Budget must be passed in cents (e.g., 1000 = $10.00)
    fieldsToUpdate[Campaign.Fields.daily_budget] = updates.dailyBudget;
  }

  await campaign.update([], fieldsToUpdate);
  return { id: campaignId, updated: true, changes: fieldsToUpdate };
}

async function deleteCampaign(campaignId) {
  const campaign = new Campaign(campaignId, null, null, adsApi);
  await campaign.delete();
  return { id: campaignId, deleted: true };
}

// ==========================================
// 2. PAGE POSTS (CRUD)
// ==========================================

async function createPagePost(message, pageId = defaultPageId) {
  const page = new Page(pageId, undefined, undefined, pageApi);
  const post = await page.createFeed([], { message });
  return { id: post.id };
}

async function getPagePosts(limit = 5, pageId = defaultPageId) {
  //const page = new Page(pageId, null, null, pageApi);
  const page = new Page(pageId, undefined, undefined, pageApi);

  const posts = await page.getFeed(
    //const posts = await page.getPosts(
    [Post.Fields.id, Post.Fields.message, Post.Fields.created_time],
    { limit },
  );

  return posts.map((p) => ({
    id: p.id,
    message: p.message,
    createdTime: p.created_time,
  }));
}

async function updatePagePost(postId, message) {
  const post = new Post(postId, null, null, pageApi);
  await post.update([], { message });
  return { id: postId, updated: true };
}

async function deletePagePost(postId) {
  const post = new Post(postId, null, null, pageApi);
  await post.delete();
  return { id: postId, deleted: true };
}

// ==========================================
// 3. COMMENTS & REPLIES
// ==========================================

async function getPostComments(postId) {
  const post = new Post(postId, null, null, pageApi);
  const comments = await post.getComments([
    Comment.Fields.id,
    Comment.Fields.message,
    Comment.Fields.from,
    Comment.Fields.created_time,
  ]);

  return comments.map((c) => ({
    id: c.id,
    message: c.message,
    from: c.from,
    createdTime: c.created_time,
  }));
}

async function replyToComment(commentId, message) {
  const comment = new Comment(commentId, null, null, pageApi);
  const reply = await comment.createComment([], { message });
  return { id: reply.id };
}

async function hideComment(commentId, isHidden = true) {
  const comment = new Comment(commentId, null, null, pageApi);
  await comment.update([], { is_hidden: isHidden });
  return { id: commentId, isHidden };
}

async function deleteComment(commentId) {
  const comment = new Comment(commentId, null, null, pageApi);
  await comment.delete();
  return { id: commentId, deleted: true };
}

// ==========================================
// 4. MESSENGER CHATS
// ==========================================

async function getConversations(limit = 5, pageId = defaultPageId) {
  const page = new Page(pageId, null, null, pageApi);
  const conversations = await page.getConversations(
    [
      "id",
      "updated_time",
      "participants",
      "messages{message,from,created_time}",
    ],
    { limit },
  );

  return conversations.map((convo) => {
    const user = convo.participants?.data?.find((p) => p.id !== pageId);
    return {
      conversationId: convo.id,
      updatedTime: convo.updated_time,
      user: user ? { id: user.id, name: user.name } : null,
      messages: convo.messages?.data || [],
    };
  });
}

async function sendChatMessage(recipientPsid, text) {
  const response = await pageApi.call("POST", ["me", "messages"], {
    recipient: { id: recipientPsid },
    messaging_type: "RESPONSE",
    message: { text },
  });

  return { messageId: response.message_id };
}

// ==========================================
// 5. PAGE STORIES (PHOTO, VIDEO, READ)
// ==========================================

/**
 * Publish a Photo Story from a public image URL
 */
async function publishPhotoStory(imageUrl, pageId = defaultPageId) {
  // Step 1: Upload the photo as unpublished to get a photo_id
  const uploadResponse = await pageApi.call("POST", [pageId, "photos"], {
    url: imageUrl,
    published: false,
  });

  if (!uploadResponse || !uploadResponse.id) {
    throw new Error("Failed to upload unpublished photo for story.");
  }

  // Step 2: Publish the uploaded photo to Page Stories
  const storyResponse = await pageApi.call("POST", [pageId, "photo_stories"], {
    photo_id: uploadResponse.id,
  });

  return {
    success: storyResponse.success,
    postId: storyResponse.post_id,
    photoId: uploadResponse.id,
  };
}

/**
 * Publish a Video Story from a public video URL (MP4/MOV)
 */
async function publishVideoStory(videoUrl, pageId = defaultPageId) {
  // Step 1: Initialize a video story upload session
  const startResponse = await pageApi.call("POST", [pageId, "video_stories"], {
    upload_phase: "start",
  });

  const { video_id: videoId, upload_url: uploadUrl } = startResponse;

  // Step 2: Upload the hosted video file URL to Meta's video server
  const uploadRes = await fetch(uploadUrl, {
    method: "POST",
    headers: {
      Authorization: `OAuth ${pageAccessToken}`,
      file_url: videoUrl,
    },
  });

  const uploadResult = await uploadRes.json();
  if (!uploadResult.success) {
    throw new Error(`Video upload failed: ${JSON.stringify(uploadResult)}`);
  }

  // Step 3: Finish and publish the video story
  const finishResponse = await pageApi.call("POST", [pageId, "video_stories"], {
    upload_phase: "finish",
    video_id: videoId,
  });

  return {
    success: finishResponse.success,
    postId: finishResponse.post_id,
    videoId,
  };
}

/**
 * Get currently active (unexpired, <24h) stories on the Page
 */
async function getPageStories(pageId = defaultPageId) {
  const response = await pageApi.call("GET", [pageId, "stories"], {
    fields: "post_id,status,creation_time,media_type,media_id,url",
  });

  return response.data || [];
}

module.exports = {
  // Campaigns
  getCampaigns,
  createCampaign,
  updateCampaign,
  deleteCampaign,
  // Posts
  createPagePost,
  getPagePosts,
  updatePagePost,
  deletePagePost,
  // Comments
  getPostComments,
  replyToComment,
  hideComment,
  deleteComment,
  // Chats
  getConversations,
  sendChatMessage,
  // Stories
  publishPhotoStory,
  publishVideoStory,
  getPageStories,
};
