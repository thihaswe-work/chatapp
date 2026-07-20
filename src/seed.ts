import { addDoc, collection, doc, setDoc, Timestamp } from "firebase/firestore";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { db, auth } from "./firebase";

const sampleUsers = [
  { name: "Alice", email: "alice@test.com", password: "test123" },
  { name: "Bob", email: "bob@test.com", password: "test123" },
  { name: "Charlie", email: "charlie@test.com", password: "test123" },
  { name: "Diana", email: "diana@test.com", password: "test123" },
];

const publicMessages = [
  "Hey everyone! 👋",
  "Good morning!",
  "Has anyone seen the latest movie?",
  "I'm working on a new project",
  "Let's meet up this weekend",
  "Does anyone know a good restaurant?",
  "The weather is amazing today",
  "Just finished reading a great book",
  "Anyone up for a game night?",
  "Check out this cool link!",
  "Happy Monday everyone!",
  "Who's excited for the weekend?",
  "I need some advice on coding",
  "Just deployed my first app! 🚀",
  "Coffee chat anyone?",
  "Love the new design!",
  "Has anyone tried the new framework?",
  "Happy birthday to me! 🎂",
  "Let's start a study group",
  "Great discussion everyone!",
];

const privateChatTopics = [
  "Hey, how are you?",
  "Did you get my email?",
  "Let's work on that project together",
  "Thanks for your help yesterday!",
  "Are you free for lunch?",
  "I sent you the files",
  "Great meeting you!",
  "Let's catch up soon",
  "Can you review my code?",
  "Thanks a lot!",
];

function hoursAgo(n: number): Date {
  const d = new Date();
  d.setHours(d.getHours() - n);
  return d;
}

export async function seedData() {
  const results: string[] = [];

  try {
    const createdUsers: { uid: string; name: string; email: string }[] = [];

    for (const u of sampleUsers) {
      try {
        const cred = await createUserWithEmailAndPassword(
          auth,
          u.email,
          u.password
        );
        await setDoc(doc(db, "users", cred.user.uid), {
          uid: cred.user.uid,
          email: u.email,
          displayName: u.name,
        });
        createdUsers.push({
          uid: cred.user.uid,
          name: u.name,
          email: u.email,
        });
        results.push(`Created user: ${u.name}`);
      } catch (err: any) {
        if (err.code === "auth/email-already-in-use") {
          results.push(`User ${u.name} already exists, skipping`);
        } else {
          results.push(`Error creating ${u.name}: ${err.message}`);
        }
      }
    }

    const currentUser = auth.currentUser;
    if (currentUser) {
      const me = {
        uid: currentUser.uid,
        name: currentUser.displayName || currentUser.email || "Me",
        email: currentUser.email || "",
      };
      createdUsers.push(me);
    }

    if (createdUsers.length < 2) {
      results.push("Need at least 2 users. Create an account first.");
      return results;
    }

    for (let i = 0; i < publicMessages.length; i++) {
      const sender = createdUsers[i % createdUsers.length];
      await addDoc(collection(db, "messages"), {
        message: publicMessages[i],
        userId: sender.uid,
        userName: sender.name,
        createdAt: Timestamp.fromDate(hoursAgo(publicMessages.length - i)),
      });
    }
    results.push(`Added ${publicMessages.length} public messages`);

    for (let a = 0; a < Math.min(createdUsers.length, 3); a++) {
      for (let b = a + 1; b < Math.min(createdUsers.length, 4); b++) {
        const u1 = createdUsers[a];
        const u2 = createdUsers[b];
        const chatId = [u1.uid, u2.uid].sort().join("_");

        for (let i = 0; i < privateChatTopics.length; i++) {
          const sender = i % 2 === 0 ? u1 : u2;
          const receiver = i % 2 === 0 ? u2 : u1;
          await addDoc(
            collection(db, "privateChats", chatId, "messages"),
            {
              text: `${sender.name}: ${privateChatTopics[i]}`,
              from: sender.uid,
              to: receiver.uid,
              createdAt: Timestamp.fromDate(
                hoursAgo(privateChatTopics.length - i + a)
              ),
            }
          );
        }
        results.push(
          `Added ${privateChatTopics.length} messages between ${u1.name} and ${u2.name}`
        );
      }
    }

    results.push("Done! Refresh the page to see the data.");
  } catch (err: any) {
    results.push(`Seed error: ${err.message}`);
  }

  return results;
}
