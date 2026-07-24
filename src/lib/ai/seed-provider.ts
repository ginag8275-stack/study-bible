/**
 * Seed AI Provider — fully functional RAG demo without external APIs.
 *
 * Uses pre-written response templates for common questions about John 1-5
 * combined with live RAG retrieval from the seed Bible data. For queries
 * outside John 1-5, returns a scope-limitation message.
 *
 * Architecture:
 *  1. Classify the user query into a topic category.
 *  2. Retrieve context via the RAG pipeline.
 *  3. Select / assemble a response that cites real verses and Strong's data.
 */

import type { AiProvider, AiConversation, AiResponse, Citation } from './types';
import { retrieveContext } from './rag';

// ─── Response Templates ──────────────────────────────────────────────────────

interface CannedResponse {
  /** Keywords that trigger this response (matched case-insensitive against query) */
  triggers: string[];
  /** Response builder — receives the query and RAG citations, returns answer text */
  build: (query: string, citations: Citation[]) => string;
}

const WELCOME_MESSAGE = `Hello! I'm your Bible study assistant, grounded in the Gospel of John. 

In this demo, I can study John chapters 1–5 in depth — including verse explanations, original Greek word meanings, historical context, and theological themes. The full Bible will be available when the database is connected.

How can I help you explore God's Word today?`;

const SCOPE_LIMIT_MESSAGE = `I can currently study John chapters 1–5 in depth. The full Bible will be available when the database is connected.

In the meantime, here are some questions I can help with:
• Explain John 1:1 — the profound opening of John's Gospel
• What does "logos" (λόγος) mean in John 1?
• Who wrote the Gospel of John?
• What does it mean to be "born again" (John 3)?
• Tell me about the Samaritan woman at the well (John 4)
• What happened at the pool of Bethesda (John 5)?`;

// ─── Canned Responses ────────────────────────────────────────────────────────

const CANNED_RESPONSES: CannedResponse[] = [
  // ── John 1:1 / Logos ──────────────────────────────────────────────────────
  {
    triggers: ['john 1:1', 'john 1:1-', 'logos', 'λόγος', 'word was god', 'in the beginning was the word', 'explain john 1'],
    build: (_q, citations) => {
      const jn11 = citations.find((c) => c.reference === 'John 1:1');
      const g3056 = citations.find((c) => c.reference.includes('G3056'));
      const g746 = citations.find((c) => c.reference.includes('G746'));

      let response = '## John 1:1 — The Word in the Beginning\n\n';

      response += `John opens his Gospel with one of the most profound statements in all of Scripture: **"In the beginning was the Word, and the Word was with God, and the Word was God."**\n\n`;

      response += `**What does this verse teach?**\n\n`;

      if (g3056) {
        response += `The Greek word translated "Word" is **λόγος (logos, G3056)** — a term rich with meaning in both Jewish and Greek thought. To the Greeks, logos referred to the rational principle governing the universe. To the Jews, God's "word" was His active, creative, and revealing power (as in Genesis 1, where God *spoke* creation into existence). John uses this term to bridge both worlds: Jesus is the divine Logos — God's ultimate self-expression, the agent of creation, and the one who reveals the Father.\n\n`;
      }

      if (g746) {
        response += `The phrase **"in the beginning"** uses the Greek word **ἀρχή (archē, G746)** — the same word that opens the Greek translation of Genesis 1:1. John deliberately echoes the creation account, establishing that the Word was already present before anything was created. The Word is eternal, not a created being.\n\n`;
      }

      response += `**Three affirmations about the Word:**\n\n`;
      response += `1. **"The Word was"** — The Word existed before creation. The Greek verb ἦν (*ēn*, "was") is in the imperfect tense, indicating continuous existence in the past. The Word did not *become* at a point in time; the Word always *was*.\n\n`;
      response += `2. **"The Word was with God"** — The Greek preposition πρὸς (*pros*) implies not merely proximity but intimate relationship and orientation *toward*. The Word was in face-to-face communion with God. This affirms the personal distinction between the Word and God the Father — a foundation for the doctrine of the Trinity.\n\n`;
      response += `3. **"The Word was God"** — This is the most direct statement of Christ's deity in the New Testament. The Word is not merely *like* God or *from* God; the Word *is* God. This does not mean the Word is the Father, but that the Word shares the same divine nature. The grammar (θεὸς ἦν ὁ λόγος) emphasizes the quality of the Word's being: what God was, the Word was.\n\n`;

      response += `**Context:** This verse is the opening of John's prologue (1:1–18), a theologically dense introduction that establishes the major themes of the Gospel: the divinity of Christ, His role in creation, the incarnation, and the offer of eternal life through faith.`;

      return response;
    },
  },

  // ── John 1:14 / Incarnation ───────────────────────────────────────────────
  {
    triggers: ['john 1:14', 'incarnation', 'word made flesh', 'word became flesh', 'dwelt among us'],
    build: (_q, citations) => {
      const g3056 = citations.find((c) => c.reference.includes('G3056'));
      const g5485 = citations.find((c) => c.reference.includes('G5485'));
      const g225 = citations.find((c) => c.reference.includes('G225'));

      let response = '## John 1:14 — The Incarnation\n\n';
      response += `**"And the Word was made flesh, and dwelt among us, (and we beheld his glory, the glory as of the only begotten of the Father,) full of grace and truth."**\n\n`;

      if (g3056) {
        response += `The **Word (λόγος, logos, G3056)** — the same eternal Word who was with God and was God in verse 1 — "became flesh." This is the central miracle of the Christian faith: God took on human nature. The Greek verb ἐγένετο (*egeneto*, "became") marks a decisive event in history. The eternal entered time; the infinite became finite; the Creator became a creature — without ceasing to be God.\n\n`;
      }

      response += `**Key observations:**\n\n`;
      response += `• **"Dwelt among us"** — The Greek verb σκηνόω (*skēnoō*) literally means "to pitch a tent" or "to tabernacle." This echoes the Old Testament tabernacle where God's presence dwelt among Israel (Exodus 25:8). In Jesus, God's presence is no longer in a tent or temple made of stone, but in a human person.\n\n`;
      response += `• **"We beheld his glory"** — John speaks as an eyewitness. He, along with Peter and James, saw Jesus transfigured (Matthew 17). He also saw the glory of Christ in His miracles, death, and resurrection.\n\n`;
      response += `• **"The only begotten of the Father"** — The Greek μονογενής (*monogenēs*) means unique, one-of-a-kind. Jesus' sonship is unlike any other.\n\n`;

      if (g5485 && g225) {
        response += `• **"Full of grace and truth"** — **Grace (χάρις, charis, G5485)** is God's unmerited favor, and **truth (ἀλήθεια, alētheia, G225)** is the ultimate reality revealed in Christ. This pairing echoes the Old Testament description of God as "abounding in steadfast love and faithfulness" (Exodus 34:6). Jesus embodies the covenant faithfulness of God.\n\n`;
      }

      return response;
    },
  },

  // ── Born Again / John 3 ────────────────────────────────────────────────────
  {
    triggers: ['born again', 'john 3', 'nicodemus', 'born of water', 'born of the spirit', 'john 3:16', 'eternal life', 'new birth'],
    build: (_q, citations) => {
      const jn316 = citations.find((c) => c.reference === 'John 3:16');
      let response = '## John 3 — The New Birth\n\n';

      response += `Jesus' conversation with Nicodemus (John 3:1–21) is one of the most important passages in the Bible about salvation. Nicodemus, a Pharisee and "ruler of the Jews," came to Jesus by night — perhaps out of caution, perhaps symbolic of his spiritual darkness.\n\n`;

      response += `**"Except a man be born again" (v. 3)**\n\n`;
      response += `The Greek phrase is γεννηθῇ ἄνωθεν (*gennēthē anōthen*), which can mean either "born again" or "born from above." Jesus likely intends both meanings: this new birth is both a second beginning and a birth that originates from heaven, not from human effort.\n\n`;

      response += `Nicodemus misunderstands literally (v. 4): "How can a man be born when he is old?" This is a pattern in John's Gospel — people take Jesus' words at the physical level when He is speaking of spiritual realities (compare the woman at the well in John 4, and the crowd after the feeding in John 6).\n\n`;

      response += `**"Born of water and of the Spirit" (v. 5)**\n\n`;
      response += `This likely refers to a single birth with two aspects: cleansing (water) and renewal (Spirit). It echoes Ezekiel 36:25–27, where God promises to "sprinkle clean water" and "put a new spirit within you." The new birth is a sovereign work of God; as verse 8 says, the Spirit "bloweth where it listeth" — like the wind, beyond human control or prediction.\n\n`;

      if (jn316) {
        response += `**John 3:16 — The Gospel in a verse**\n\n`;
        response += `"For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life."\n\n`;
        response += `This verse summarizes the Gospel: (1) **God's love** is the source of salvation; (2) **the scope** is "the world" — not just Israel; (3) **the means** is God giving His Son; (4) **the response** is faith — "whosoever believeth"; (5) **the result** is eternal life, not perishing. The Greek word for "world" is **κόσμος (kosmos, G2889)** — the fallen, rebellious world that stands in opposition to God. Yet this is what God loves.\n\n`;
      }

      response += `**"He must increase, but I must decrease" (v. 30)**\n\n`;
      response += `The chapter concludes with John the Baptist's final testimony. When his disciples express concern that Jesus is drawing larger crowds, John responds with humility: his role was to prepare the way, not to be the destination. This is a model for all Christian ministry.`;

      return response;
    },
  },

  // ── Samaritan Woman / John 4 ───────────────────────────────────────────────
  {
    triggers: ['samaritan', 'woman at the well', 'john 4', 'living water', 'jacob\'s well', 'worship in spirit', 'messiah'],
    build: (_q, citations) => {
      let response = '## John 4 — The Samaritan Woman at the Well\n\n';

      response += `John 4 records one of the most remarkable encounters in the Gospels: Jesus' conversation with a Samaritan woman at Jacob's well. This encounter breaks multiple social conventions of the first century:\n\n`;
      response += `• **Ethnic barrier** — Jews and Samaritans had centuries of mutual hostility. The woman herself notes: "the Jews have no dealings with the Samaritans" (v. 9).\n`;
      response += `• **Gender barrier** — Rabbis typically did not engage in public conversation with women.\n`;
      response += `• **Moral barrier** — The woman had five husbands and was living with a man who was not her husband (v. 17–18). She came to draw water alone at noon — the hottest hour — perhaps to avoid the other women who came in the cooler morning.\n\n`;

      response += `**"Living water" (v. 10)**\n\n`;
      response += `Jesus introduces the metaphor of **"living water" (ὕδωρ ζῶν, hydōr zōn, G5204)**. The woman interprets this literally — the well is deep, and Jesus has nothing to draw with. But Jesus is speaking of spiritual water that "shall be in him a well of water springing up into everlasting life" (v. 14).\n\n`;

      response += `This imagery draws from Old Testament promises: God is described as "the fountain of living waters" (Jeremiah 2:13), and Isaiah prophesied, "with joy shall ye draw water out of the wells of salvation" (Isaiah 12:3). Jesus claims to be the fulfillment of these promises.\n\n`;

      response += `**Worship in Spirit and Truth (v. 21–24)**\n\n`;
      response += `When the woman raises the theological dispute between Jews and Samaritans about the proper place of worship, Jesus transcends the debate. He announces a new era: "the hour cometh, and now is, when the true worshippers shall worship the Father in spirit and in truth" (v. 23).\n\n`;
      response += `True worship is not about geography — not Mount Gerizim, not Jerusalem — but about the heart's orientation toward God, empowered by the Holy Spirit and grounded in the truth revealed in Christ.\n\n`;

      response += `**The first evangelist (v. 28–30, 39–42)**\n\n`;
      response += `The woman leaves her waterpot — the very reason she came — and runs to tell her village about Jesus. "Come, see a man, which told me all things that ever I did: is not this the Christ?" (v. 29). Many Samaritans believed because of her testimony, and later because they heard Jesus themselves. She becomes the first missionary to the Samaritans — an unlikely evangelist whom Jesus chose and transformed.`;

      return response;
    },
  },

  // ── Pool of Bethesda / John 5 ──────────────────────────────────────────────
  {
    triggers: ['john 5', 'bethesda', 'pool', 'healing', 'invalid', 'sabbath', 'son of god', 'father and son', 'resurrection', 'judgment'],
    build: (_q, citations) => {
      let response = '## John 5 — Healing at the Pool of Bethesda\n\n';

      response += `John 5 marks a turning point in the Gospel. Jesus heals a man who had been an invalid for **38 years** at the pool of Bethesda in Jerusalem — and He does it on the Sabbath. This provokes escalating conflict with the Jewish religious leaders, leading to Jesus' extended teaching about His relationship with the Father.\n\n`;

      response += `**The healing (v. 1–9)**\n\n`;
      response += `The pool of Bethesda ("house of mercy") had five porches where "a great multitude of impotent folk" lay waiting for the stirring of the water, believing it had healing power (v. 4). Jesus approaches one man — not the whole crowd — and asks him a searching question: **"Wilt thou be made whole?"** (v. 6).\n\n`;
      response += `The man's answer reveals his hopelessness: he has no one to help him into the pool. After 38 years — longer than many people lived in that era — he seems to have lost all expectation of healing. Jesus does not help him into the water; He simply speaks: "Rise, take up thy bed, and walk" (v. 8). The Word that created the universe (John 1:3) now recreates a broken body.\n\n`;

      response += `**The Sabbath controversy (v. 10–18)**\n\n`;
      response += `The Jewish leaders confront the healed man for carrying his bed on the Sabbath — focusing on a rule violation rather than celebrating a miracle. When they learn Jesus is responsible, they persecute Him. Jesus responds with a stunning claim: **"My Father worketh hitherto, and I work"** (v. 17). By calling God His own Father, Jesus claims a unique, intimate relationship that the leaders rightly interpret as "making himself equal with God" (v. 18).\n\n`;

      response += `**Jesus' divine authority (v. 19–30)**\n\n`;
      response += `Jesus explains His relationship with the Father through several key affirmations:\n\n`;
      response += `1. **The Son does what the Father does** (v. 19) — Jesus acts in perfect unity with the Father, not independently.\n`;
      response += `2. **The Son gives life** (v. 21) — Just as the Father raises the dead, so the Son gives spiritual and physical life.\n`;
      response += `3. **The Son executes judgment** (v. 22, 27) — The Father has entrusted all judgment to the Son, a divine prerogative.\n`;
      response += `4. **The Son deserves equal honor** (v. 23) — To honor the Son is to honor the Father; to dishonor the Son is to dishonor the Father.\n\n`;

      response += `**Witnesses to Jesus (v. 31–47)**\n\n`;
      response += `Jesus lists the witnesses that testify to His identity: John the Baptist (v. 33–35), His own works (v. 36), the Father Himself (v. 37), and the Scriptures (v. 39). He confronts the leaders with a piercing observation: **"Search the scriptures; for in them ye think ye have eternal life: and they are they which testify of me. And ye will not come to me, that ye might have life"** (v. 39–40). It is possible to study the Bible diligently and yet miss the One it is all about.`;

      return response;
    },
  },

  // ── Authorship ─────────────────────────────────────────────────────────────
  {
    triggers: ['who wrote', 'author', 'authorship', 'gospel of john author', 'john the apostle', 'disciple whom jesus loved'],
    build: (_q, _citations) => {
      let response = `## Who Wrote the Gospel of John?\n\n`;
      response += `The Gospel of John was written by **John the Apostle**, the son of Zebedee and brother of James — one of the twelve disciples and part of Jesus' inner circle (along with Peter and James).\n\n`;

      response += `**Internal evidence:**\n\n`;
      response += `• The author refers to himself as **"the disciple whom Jesus loved"** (John 13:23; 19:26; 20:2; 21:7, 20). This self-designation is not arrogance but wonder — John never gets over the fact that Jesus loved him.\n`;
      response += `• The author shows detailed knowledge of first-century Jerusalem geography (the pool of Bethesda with five porches — confirmed by archaeology), Jewish festivals, and customs.\n`;
      response += `• The Gospel is written by an eyewitness: "And he that saw it bare record, and his record is true: and he knoweth that he saith true" (John 19:35).\n\n`;

      response += `**External evidence:**\n\n`;
      response += `• Early church tradition unanimously attributes the Gospel to John. Irenaeus (c. AD 180), who was a disciple of Polycarp (who was a disciple of John), writes that "John, the disciple of the Lord… published the Gospel while living in Ephesus in Asia."\n`;
      response += `• The Gospel is traditionally dated to around AD 85–95, though some scholars argue for an earlier date.\n\n`;

      response += `**Purpose:** John explicitly states his purpose in John 20:31: "But these are written, that ye might believe that Jesus is the Christ, the Son of God; and that believing ye might have life through his name." John's Gospel is evangelistic — written to bring readers to faith in Jesus as the divine Son of God.`;
      return response;
    },
  },

  // ── General John overview ──────────────────────────────────────────────────
  {
    triggers: ['overview', 'summary', 'what is john about', 'gospel of john', 'introduction', 'purpose', 'structure'],
    build: (_q, _citations) => {
      let response = `## Overview of the Gospel of John\n\n`;
      response += `The Gospel of John is unique among the four Gospels. While Matthew, Mark, and Luke (the "Synoptic Gospels") share a similar outline and overlap in content, John takes a different approach — more theological, more reflective, more focused on who Jesus *is* than on what He *did*.\n\n`;

      response += `**Structure:**\n\n`;
      response += `1. **Prologue (1:1–18)** — A theological introduction establishing Jesus' divinity and incarnation.\n`;
      response += `2. **The Book of Signs (1:19–12:50)** — Jesus' public ministry demonstrated through seven "signs" (miracles pointing to His identity), including turning water to wine (ch. 2), healing the official's son (ch. 4), healing at Bethesda (ch. 5), feeding the 5,000 (ch. 6), walking on water (ch. 6), healing the blind man (ch. 9), and raising Lazarus (ch. 11).\n`;
      response += `3. **The Book of Glory (13:1–20:31)** — The Upper Room discourse, Jesus' arrest, trial, crucifixion, and resurrection.\n`;
      response += `4. **Epilogue (21:1–25)** — The miraculous catch of fish, Peter's restoration, and the final testimony.\n\n`;

      response += `**Key themes:**\n\n`;
      response += `• **The Deity of Christ** — From the opening verse ("the Word was God") to Thomas' confession ("My Lord and my God," 20:28), John unambiguously presents Jesus as divine.\n`;
      response += `• **Belief / Faith** — The verb πιστεύω (pisteuō, "to believe") appears nearly 100 times. John's Gospel is designed to produce faith (20:31).\n`;
      response += `• **Life** — Jesus offers "eternal life" (ζωὴ αἰώνιος), not merely endless existence but the quality of life that comes from knowing God (17:3).\n`;
      response += `• **Light and Darkness** — A major contrast throughout the Gospel. Jesus is the Light who exposes and overcomes the darkness.\n`;
      response += `• **Witness / Testimony** — John the Baptist, the Scriptures, the works of Jesus, the Father, and the Spirit all bear witness to Christ.\n\n`;

      response += `In this demo, I have in-depth access to John chapters 1–5, which cover the prologue, the first disciples, the wedding at Cana, the temple cleansing, Nicodemus, the Samaritan woman, and the healing at Bethesda.`;
      return response;
    },
  },
];

// ─── Query Classification ────────────────────────────────────────────────────

function classifyQuery(query: string): CannedResponse | null {
  const q = query.toLowerCase().trim();

  for (const canned of CANNED_RESPONSES) {
    for (const trigger of canned.triggers) {
      if (q.includes(trigger.toLowerCase())) {
        return canned;
      }
    }
  }

  return null;
}

// ─── Scope Detection ─────────────────────────────────────────────────────────

/**
 * Check if query is likely about John 1-5 topics.
 * If the query references books/chapters outside John or clearly
 * unrelated biblical content, it's out of scope.
 */
function isInScope(query: string): boolean {
  const q = query.toLowerCase();

  // Explicit out-of-scope patterns
  const outOfScopePatterns = [
    /\b(matthew|mark|luke|acts|romans|corinthians|galatians|ephesians|philippians|colossians|thessalonians|timothy|titus|philemon|hebrews|james|peter|jude|revelation)\b/i,
    /\bgenesis|exodus|leviticus|numbers|deuteronomy|joshua|judges|ruth|samuel|kings|chronicles|ezra|nehemiah|esther|job|psalm|proverb|ecclesiastes|isaiah|jeremiah|lamentations|ezekiel|daniel|hosea|joel|amos|obadiah|jonah|micah|nahum|habakkuk|zephaniah|haggai|zechariah|malachi\b/i,
    /\bjohn 6\b/i,
    /\bjohn 7\b/i,
    /\bjohn 8\b/i,
    /\bjohn 9\b/i,
    /\bjohn 1[0-9]\b/i,
    /\bjohn 2[01]\b/i,
  ];

  for (const pattern of outOfScopePatterns) {
    if (pattern.test(q)) return false;
  }

  // In-scope patterns (John 1-5 topics)
  const inScopePatterns = [
    /\bjohn\b/i,
    /\blogos\b/i,
    /\bword\b.*\bgod\b/i,
    /\bborn again\b/i,
    /\bnicodemus\b/i,
    /\bsamaritan\b/i,
    /\bliving water\b/i,
    /\bbethesda\b/i,
    /\bgospel\b/i,
    /\bjesus\b/i,
    /\bchrist\b/i,
    /\bbible\b/i,
    /\bscripture\b/i,
    /\bverse\b/i,
    /\bincarnation\b/i,
    /\bgrace\b/i,
    /\btruth\b/i,
    /\bworship\b/i,
    /\bspirit\b/i,
    /\beternal life\b/i,
    /\bmiracle\b/i,
    /\btemple\b/i,
    /\bcan[aà]\b/i,
    /\bdisciple\b/i,
  ];

  for (const pattern of inScopePatterns) {
    if (pattern.test(q)) return true;
  }

  // Default: if the query is short and possibly Bible-related, try it
  return q.length > 5;
}

// ─── Provider Implementation ─────────────────────────────────────────────────

export function createSeedProvider(): AiProvider {
  return {
    id: 'seed-demo',
    name: 'Demo AI',
    requiresApiKey: false,

    async sendMessage(
      _conversation: AiConversation,
      userMessage: string
    ): Promise<AiResponse> {
      // Simulate processing delay for realistic UX
      await new Promise((r) => setTimeout(r, 800 + Math.random() * 1200));

      const query = userMessage.trim();

      // Check scope
      if (!isInScope(query)) {
        return {
          content: SCOPE_LIMIT_MESSAGE,
          citations: [],
          tokensUsed: 0,
          modelName: 'seed-demo',
        };
      }

      // Retrieve context via RAG
      const citations = retrieveContext(query);

      // Classify and build response
      const canned = classifyQuery(query);

      if (canned) {
        const content = canned.build(query, citations);
        return {
          content,
          citations,
          tokensUsed: 0,
          modelName: 'seed-demo',
        };
      }

      // Fallback: generic response built from RAG citations
      if (citations.length > 0) {
        let content = `Based on the Gospel of John, here's what I found in response to your question:\n\n`;

        const verseCitations = citations.filter((c) => c.source === 'KJV');
        const strongsCitations = citations.filter((c) => c.source === 'Strong');

        if (verseCitations.length > 0) {
          content += `**Relevant passages:**\n\n`;
          for (const cite of verseCitations) {
            content += `• **${cite.reference}** (KJV): "${cite.text}"\n\n`;
          }
        }

        if (strongsCitations.length > 0) {
          content += `**Key Greek words:**\n\n`;
          for (const cite of strongsCitations) {
            content += `• ${cite.text}\n\n`;
          }
        }

        content += `Although I don't have a specific study prepared for exactly this question, these passages should give you a good starting point. Would you like me to explore any of them in more depth?`;

        return {
          content,
          citations,
          tokensUsed: 0,
          modelName: 'seed-demo',
        };
      }

      // No relevant citations found
      return {
        content: `That's an interesting question. Unfortunately, with the current demo scope limited to John chapters 1–5, I don't have the context to provide a grounded answer. ${SCOPE_LIMIT_MESSAGE}`,
        citations: [],
        tokensUsed: 0,
        modelName: 'seed-demo',
      };
    },
  };
}

// ─── Welcome Message ─────────────────────────────────────────────────────────

export function getWelcomeMessage(): string {
  return WELCOME_MESSAGE;
}
