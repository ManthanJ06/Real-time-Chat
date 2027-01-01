const rules = [
  {
    keywords: ["hello", "hi", "hey"],
    response: "Hello! How can I help you?",
  },
  {
    keywords: ["name", "what is your Name", "who are you"],
    response: "I am a MJ designed to assist you with your basic queries.",
  },
  {
    keywords: ["register", "signup", "sign up"],
    response: "Click Register on the login page to create an account.",
  },
  {
    keywords: ["login", "signin", "sign in"],
    response: "Enter your username and password to log in.",
  },
  {
    keywords: ["password", "forgot password"],
    response: "Currently, password recovery is not available.",
  },
  {
    keywords: ["bye", "goodbye"],
    response: "Goodbye! Have a nice day.",
  },
  {
    keywords: ["help", "support", "assist"],
    response:
      "Sure! I can help you with registration, login, messaging and account-related queries.",
  },
  {
    keywords: ["how are you", "how are u"],
    response: "I'm doing great! Thanks for asking. How can I help you?",
  },
  {
    keywords: ["thank you", "thanks", "thx"],
    response: "You're welcome! Happy to help.",
  },
  {
    keywords: ["good morning", "morning"],
    response: "Good morning! Hope you have a wonderful day.",
  },
  {
    keywords: ["good night", "night"],
    response: "Good night! Have a great sleep.",
  },
  {
    keywords: ["good evening", "evening"],
    response: "Good evening! How can I assist you today?",
  },
  {
    keywords: ["what can you do", "your features", "features"],
    response:
      "I can answer basic questions about ChatApp, including login, registration and messaging.",
  },
  {
    keywords: ["how to send message", "send a message"],
    response:
      "Select a user from the sidebar, type your message and click the Send button.",
  },
  {
    keywords: ["chat", "messaging"],
    response:
      "ChatApp allows users to communicate with each other through real-time messaging.",
  },
  {
    keywords: ["create account", "new account"],
    response:
      "To create an account, go to the registration page and enter your username and password.",
  },
  {
    keywords: ["change username", "update username"],
    response: "Username changing is currently not available in ChatApp.",
  },
  {
    keywords: ["logout", "log out", "sign out"],
    response:
      "Click the Logout button at the top-right corner to log out of your account.",
  },
  {
    keywords: ["online", "active users"],
    response:
      "Users who are currently connected to ChatApp appear in the users list.",
  },
  {
    keywords: ["offline", "not online"],
    response:
      "A user may not appear online if they are disconnected from ChatApp.",
  },
  {
    keywords: ["privacy", "secure", "security"],
    response:
      "ChatApp uses password hashing and JWT-based authentication to help protect user accounts.",
  },
  {
    keywords: ["forgot username", "forgot my username"],
    response:
      "Please contact the administrator if you cannot remember your username.",
  },
  {
    keywords: ["multiple devices", "another device"],
    response:
      "You can connect to ChatApp from another device by logging in with your account.",
  },
  {
    keywords: ["error", "something went wrong", "problem"],
    response:
      "Please check your internet connection and try again. If the problem continues, contact support.",
  },
  {
    keywords: ["who created you", "who made you", "creator"],
    response:
      "I am the ChatApp assistant, created to help users navigate the application.",
  },
  {
    keywords: ["goodbye", "see you", "talk later"],
    response: "It was nice chatting with you! See you again.",
  },
];
function getBotResponse(message) {
  const userMessage = message.toLowerCase();

  const matchedRule = rules.find((rule) =>
    rule.keywords.some((keyword) => {
      const regex = new RegExp(`\\b${keyword}\\b`, "i");
      return regex.test(userMessage);
    }),
  );

  return matchedRule
    ? matchedRule.response
    : "Sorry, I didn't understand that. Please try asking something else.";
}
module.exports = getBotResponse;
//used regex regular expression to match whole words and ignore case sensitivity. 
// like "this" contains "hi" so it will say hello but to avoid that we have used regex.