const bizSdk = require("facebook-nodejs-business-sdk");
const accessToken = "YOUR_ACCESS_TOKEN";
const pageAccessToken = "YOUR_PAGE_ACCESS_TOKEN";
const pageId = "YOUR_PAGE_ID";
const api = bizSdk.FacebookAdsApi.init(accessToken);

const AdAccount = bizSdk.AdAccount;
const Campaign = bizSdk.Campaign;
const Page = bizSdk.Page;
const Post = bizSdk.Post;

//1. Reading Ad Campaigns
const adAccountId = "act_123456789"; //Make sure your account ID includes the act_ prefix.
// Optional: Enable debug logging to see raw HTTP requests and responses
api.setDebug(true);

async function getCampaigns() {
  try {
    const account = new AdAccount(adAccountId);
    const fields = [
      Campaign.Fields.id,
      Campaign.Fields.name,
      Campaign.Fields.status,
    ];
    const params = { effective_status: ["ACTIVE", "PAUSED"] };

    const campaigns = await account.getCampaigns(fields, params);
    campaigns.forEach((campaign) => {
      console.log(`${campaign.id}: ${campaign.name} (${campaign.status})`);
    });
  } catch (error) {
    console.error("Error fetching campaigns:", error);
  }
}

getCampaigns();

//2. Creating a New Campaign

async function createCampaign() {
  try {
    const account = new AdAccount(adAccountId);
    const newCampaign = await account.createCampaign(
      [], // Fields to return (empty array returns default ID)
      {
        [Campaign.Fields.name]: "My Node.js Test Campaign",
        [Campaign.Fields.objective]: Campaign.Objective.outcome_traffic,
        [Campaign.Fields.status]: Campaign.Status.paused,
        [Campaign.Fields.special_ad_categories]: [], // Required by Meta API
      },
    );

    console.log("Created Campaign ID:", newCampaign.id);
  } catch (error) {
    console.error("Error creating campaign:", error);
  }
}

createCampaign();

//3. Managing a Facebook Page

async function postToPage() {
  try {
    const page = new Page(pageId);
    const post = await page.createFeed([], {
      message: "Hello from the Meta Business SDK for Node.js!",
    });

    console.log("Published Post ID:", post.id);
  } catch (error) {
    console.error("Error posting to page:", error);
  }
}

postToPage();

//Managing Page Posts (Create, Read, Update, Delete)

async function managePosts() {
  const page = new Page(pageId);

  // 1. Create a new post
  const newPost = await page.createFeed([], {
    message: "Initial post from Node.js SDK!",
  });
  console.log("Created Post ID:", newPost.id);

  // 2. Read recent posts from the Page
  const posts = await page.getFeed(
    [Post.Fields.id, Post.Fields.message, Post.Fields.created_time],
    {
      limit: 5,
    },
  );
  posts.forEach((p) => console.log(`Post [${p.id}]: ${p.message}`));

  // 3. Update the newly created post
  const postInstance = new Post(newPost.id);
  await postInstance.update([], {
    message: "Updated post message via Node.js SDK!",
  });
  console.log("Post updated.");

  // 4. Delete a post (Uncomment to execute)
  // await postInstance.delete();
}

managePosts().catch(console.error);

//Reading and Replying to Comments

const Comment = bizSdk.Comment;

async function manageComments() {
  const postId = "YOUR_PAGE_ID_POST_ID"; // Format: 123456789_987654321
  const post = new Post(postId);

  // 1. Fetch comments on a specific post
  const comments = await post.getComments([
    Comment.Fields.id,
    Comment.Fields.message,
    Comment.Fields.from,
  ]);

  for (const comment of comments) {
    console.log(`Comment by ${comment.from?.name}: ${comment.message}`);

    // 2. Reply directly to a comment
    const commentObj = new Comment(comment.id);
    const reply = await commentObj.createComment([], {
      message: "Thanks for commenting on our post!",
    });
    console.log("Replied with Comment ID:", reply.id);

    // 3. Hide or delete a comment (Optional)
    // await commentObj.update([], { is_hidden: true });
    // await commentObj.delete();
  }
}

manageComments().catch(console.error);

//Reading and Sending Page Chats (Messenger)
async function manageChats() {
  const page = new Page(pageId);

  // 1. Read recent Messenger conversations and participant details
  const conversations = await page.getConversations(
    [
      "id",
      "updated_time",
      "participants",
      "messages{message,from,created_time}",
    ],
    { limit: 5 },
  );

  for (const convo of conversations) {
    console.log("Conversation ID:", convo.id);

    // Find the user's Page-Scoped ID (PSID)
    const user = convo.participants.data.find((p) => p.id !== pageId);
    if (!user) continue;

    console.log(`Chatting with: ${user.name} (PSID: ${user.id})`);

    // 2. Send a message reply using the Send API
    const response = await api.call("POST", ["me", "messages"], {
      recipient: { id: user.id },
      messaging_type: "RESPONSE", // Required for replies within the 24-hour window
      message: { text: "Hello! How can our team help you today?" },
    });

    console.log("Sent Message ID:", response.message_id);
  }
}

manageChats().catch(console.error);
