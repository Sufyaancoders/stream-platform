const { StreamChat } = require("stream-chat");
require("dotenv/config");

const apiKey = process.env.STREAM_API_KEY; // 
const apiSecret = process.env.STREAM_API_SECRET; // Fixed: was STEAM_API_SECRET, should be STREAM_API_SECRET

if (!apiKey || !apiSecret) {
  throw new Error("Stream API key or Secret is missing. Please check your environment variables.");
}

const streamClient = StreamChat.getInstance(apiKey, apiSecret);

const upsertStreamUser = async (userData) => {
  try {
    await streamClient.upsertUsers([userData]);
    return userData;
  } catch (error) {
    console.error("Error upserting Stream user:", error);
    throw error; // Re-throw the error so calling code can handle it
  }
};


// Generate a Stream token for a user
// chat token generation
const generateStreamToken = (userId) => {
  try {
    // ensure userId is a string
    const userIdStr = userId.toString();
    return streamClient.createToken(userIdStr);
  } catch (error) {
    console.error("Error generating Stream token:", error);
    throw error; // Re-throw the error so calling code can handle it
  }
};

module.exports = {
  upsertStreamUser,
  generateStreamToken
};
