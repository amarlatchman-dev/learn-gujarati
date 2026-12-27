// All teaching content lives here, so a fluent speaker can review it in one place.
// gu: Gujarati script (drives the audio), say: how it sounds, en: meaning, note: optional tip.
export const phrases = {
  kemChho: { gu: "કેમ છો?", say: "Kem chho?", en: "Hello, how are you?", note: "The everyday hello. It's the respectful form, so it's safe with anyone." },
  majama: { gu: "મજામાં", say: "Majaama", en: "I'm well", note: "The standard answer to “Kem chho?”" },
  tameKemChho: { gu: "તમે કેમ છો?", say: "Tame kem chho?", en: "And how are you?", note: "“Tame” is the respectful “you”. Use it with elders and new people." },
  nameQ: { gu: "તમારું નામ શું છે?", say: "Tamaaru naam shu chhe?", en: "What's your name?" },
  nameA: { gu: "મારું નામ માયા છે", say: "Maaru naam Maya chhe", en: "My name is Maya", note: "Swap “Maya” for your own name." },
  niceToMeet: { gu: "તમને મળીને આનંદ થયો", say: "Tamne maline aanand thayo", en: "It was nice to meet you" },
  aavjo: { gu: "આવજો", say: "Aavjo", en: "Goodbye", note: "Literally “come again”." },

  ateQ: { gu: "જમી લીધું?", say: "Jami lidhu?", en: "Have you eaten?", note: "Often a way of showing care as much as a question about food." },
  ateA: { gu: "હા, જમી લીધું", say: "Haa, jami lidhu", en: "Yes, I've eaten" },
  tasty: { gu: "બહુ સરસ છે", say: "Bahu saras chhe", en: "It's very good", note: "Works for food, a home, an outfit, nearly anything." },
  teaQ: { gu: "ચા પીશો?", say: "Chaa pisho?", en: "Will you have some tea?" },
  teaA: { gu: "હા, થોડી", say: "Haa, thodi", en: "Yes, a little" },
  moreQ: { gu: "વધારે લો ને", say: "Vadhaare lo ne", en: "Do have some more", note: "Expect to hear this more than once per meal." },
  full: { gu: "બસ, પેટ ભરાઈ ગયું", say: "Bas, pet bharaai gayu", en: "That's enough, I'm full" },
  water: { gu: "પાણી આપશો?", say: "Paani aapsho?", en: "Could you give me some water?" },

  knowQ: { gu: "ગુજરાતી આવડે છે?", say: "Gujarati aavde chhe?", en: "Do you know Gujarati?" },
  knowA: { gu: "થોડું થોડું આવડે છે", say: "Thodu thodu aavde chhe", en: "I know a little bit" },
  slowly: { gu: "ધીમે બોલો ને", say: "Dhime bolo ne", en: "Please speak slowly", note: "The “ne” on the end softens a request." },
  again: { gu: "ફરીથી કહો ને", say: "Farithi kaho ne", en: "Please say that again" },
  notUnderstood: { gu: "સમજાયું નહીં", say: "Samjaayu nahi", en: "I didn't understand" },
  whatCalled: { gu: "આને શું કહેવાય?", say: "Aane shu kahevaay?", en: "What is this called?", note: "Point at anything and ask. It turns the whole room into your teacher." },
  dontKnow: { gu: "મને ખબર નથી", say: "Mane khabar nathi", en: "I don't know" },

  homeQ: { gu: "ઘરે બધા કેમ છે?", say: "Ghare badha kem chhe?", en: "How is everyone at home?" },
  homeA: { gu: "બધા મજામાં છે", say: "Badha majaama chhe", en: "Everyone is well" },
  liveQ: { gu: "તમે ક્યાં રહો છો?", say: "Tame kyaa raho chho?", en: "Where do you live?" },
  liveA: { gu: "હું અહીં નજીકમાં રહું છું", say: "Hu ahi najikma rahu chhu", en: "I live near here" },
  doingQ: { gu: "શું કરો છો?", say: "Shu karo chho?", en: "What are you doing?" },
  doingA: { gu: "હું કામ કરું છું", say: "Hu kaam karu chhu", en: "I'm working" },
  letsGo: { gu: "ચાલો, જઈએ", say: "Chaalo, jaiye", en: "Come on, let's go" },
  tomorrow: { gu: "કાલે મળીશું", say: "Kaale malishu", en: "We'll meet tomorrow" },

  helpQ: { gu: "મદદ કરું?", say: "Madad karu?", en: "Shall I help?" },
  missYou: { gu: "તમારી યાદ આવે છે", say: "Tamaari yaad aave chhe", en: "I miss you" },
  takeCare: { gu: "ધ્યાન રાખજો", say: "Dhyaan raakhjo", en: "Take care" },
  youToo: { gu: "તમે પણ", say: "Tame pan", en: "You too" },
  dontWorry: { gu: "ચિંતા ન કરો", say: "Chinta na karo", en: "Don't worry" },
  thanks: { gu: "આભાર", say: "Aabhaar", en: "Thank you", note: "A little formal. Close family may simply say “thank you” in English." },
};

// Conversation turns: hear = what they say (optional), cue = the situation,
// good = the reply that fits, others = replies that clearly don't.
export const lessons = [
  {
    id: "meet", title: "Meet someone", win: "greet someone, trade names and say goodbye",
    phrases: ["kemChho", "majama", "tameKemChho", "nameQ", "nameA", "niceToMeet", "aavjo"],
    talk: [
      { cue: "A friend's mother opens the door.", hear: "kemChho", good: "majama", others: ["aavjo", "nameQ"] },
      { cue: "She wants to know who you are.", hear: "nameQ", good: "nameA", others: ["majama", "aavjo"] },
      { cue: "You're heading out for the night.", hear: "aavjo", good: "aavjo", others: ["nameQ", "nameA"] },
    ],
  },
  {
    id: "food", title: "Survive dinner", win: "accept tea, praise the food and stop the refills",
    phrases: ["ateQ", "ateA", "tasty", "teaQ", "teaA", "moreQ", "full", "water"],
    talk: [
      { cue: "You've just sat down in the living room.", hear: "teaQ", good: "teaA", others: ["full", "tasty"] },
      { cue: "You love the dish. Tell the cook.", good: "tasty", others: ["water", "ateQ"] },
      { cue: "A third helping is coming your way.", hear: "moreQ", good: "full", others: ["ateQ", "water"] },
    ],
  },
  {
    id: "stuck", title: "When you're lost", win: "keep a conversation going even when you miss half of it",
    phrases: ["knowQ", "knowA", "slowly", "again", "notUnderstood", "whatCalled", "dontKnow"],
    talk: [
      { cue: "An uncle is curious about you.", hear: "knowQ", good: "knowA", others: ["whatCalled", "again"] },
      { cue: "He gets excited and talks very fast. Ask him to slow down.", good: "slowly", others: ["whatCalled", "knowQ"] },
      { cue: "You spot a snack you've never seen. Ask its name.", good: "whatCalled", others: ["knowA", "slowly"] },
    ],
  },
  {
    id: "chat", title: "Small talk", win: "answer the questions everyone asks",
    phrases: ["homeQ", "homeA", "liveQ", "liveA", "doingQ", "doingA", "letsGo", "tomorrow"],
    talk: [
      { cue: "A relative calls to catch up.", hear: "homeQ", good: "homeA", others: ["letsGo", "liveA"] },
      { cue: "A new friend asks about you.", hear: "liveQ", good: "liveA", others: ["homeA", "doingA"] },
      { cue: "Your phone rings while you're at your desk.", hear: "doingQ", good: "doingA", others: ["liveA", "homeQ"] },
    ],
  },
  {
    id: "care", title: "Show you care", win: "offer help and say something warm",
    phrases: ["helpQ", "missYou", "takeCare", "youToo", "dontWorry", "thanks"],
    talk: [
      { cue: "Your aunt is carrying a tall stack of dishes.", good: "helpQ", others: ["missYou", "youToo"] },
      { cue: "You're on a call with a grandparent far away. Tell them how you feel.", good: "missYou", others: ["helpQ", "dontWorry"] },
      { cue: "The call is ending.", hear: "takeCare", good: "youToo", others: ["helpQ", "dontWorry"] },
    ],
  },
];
