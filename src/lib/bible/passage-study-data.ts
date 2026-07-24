// ============================================================================
// Passage Study Seed Data
// Study content for John chapters 1–5 — the only chapters with verse data
// in the MVP. When a database is available, this will be replaced with API
// calls to a study-content database.
// ============================================================================

export interface KeyWord {
  /** English term */
  english: string;
  /** Original language word (Greek) */
  original: string;
  /** Strong's number, e.g. "G3056" */
  strongs: string;
}

export interface CrossReference {
  /** Book ID as in BOOKS array */
  bookId: string;
  /** Chapter number */
  chapter: number;
  /** Optional verse or verse range */
  verse?: number;
  /** Optional end verse for ranges */
  endVerse?: number;
  /** Preview / description of the reference */
  preview: string;
}

export interface PassageStudyData {
  /** The book ID */
  bookId: string;
  /** The chapter number */
  chapter: number;
  /** Context overview */
  context: string;
  /** Themes list */
  themes: string[];
  /** Key original-language words in this passage */
  keyWords: KeyWord[];
  /** Cross-references */
  crossReferences: CrossReference[];
  /** Reflection questions */
  reflection: string[];
}

// ---------------------------------------------------------------------------
// Seed data — John 1–5
// ---------------------------------------------------------------------------

export const PASSAGE_STUDIES: Record<string, Record<number, PassageStudyData>> = {
  John: {
    1: {
      bookId: 'John',
      chapter: 1,
      context:
        "John's prologue (1:1–18) introduces the major themes of the Gospel: the divinity of Christ, the incarnation, and the new creation. It echoes Genesis 1 and establishes Jesus as the eternal Word of God. The rest of the chapter (1:19–51) recounts the testimony of John the Baptist and the calling of the first disciples — Andrew, Peter, Philip, and Nathanael — who recognize Jesus as the Messiah.",
      themes: [
        'The Deity of Christ',
        'Light vs. Darkness',
        'Witness / Testimony',
        'Grace and Truth',
        'The Incarnation',
      ],
      keyWords: [
        { english: 'Word', original: 'λόγος', strongs: 'G3056' },
        { english: 'Light', original: 'φῶς', strongs: 'G5457' },
        { english: 'Life', original: 'ζωή', strongs: 'G2198' },
        { english: 'Darkness', original: 'σκοτία', strongs: 'G4653' },
        { english: 'Witness', original: 'μαρτυρέω', strongs: 'G3140' },
        { english: 'Grace', original: 'χάρις', strongs: 'G5485' },
        { english: 'Truth', original: 'ἀλήθεια', strongs: 'G225' },
      ],
      crossReferences: [
        {
          bookId: 'Genesis',
          chapter: 1,
          verse: 1,
          preview: '“In the beginning God created the heaven and the earth.” — John opens with the same words, connecting creation to the Word.',
        },
        {
          bookId: 'Colossians',
          chapter: 1,
          verse: 15,
          endVerse: 20,
          preview: '“Who is the image of the invisible God, the firstborn of every creature…” — Paul’s exposition of Christ as Creator and reconciler.',
        },
        {
          bookId: 'Hebrews',
          chapter: 1,
          verse: 1,
          endVerse: 3,
          preview: '“God, who at sundry times and in divers manners spake… hath in these last days spoken unto us by his Son.” — Christ as God’s final word.',
        },
        {
          bookId: 'Revelation',
          chapter: 19,
          verse: 13,
          preview: '“And he was clothed with a vesture dipped in blood: and his name is called The Word of God.” — The Word returns as conquering King.',
        },
      ],
      reflection: [
        'How does John’s depiction of Christ as the "Word" (λόγος) shape your understanding of who Jesus is?',
        'What does it mean that "the Word became flesh" (v. 14)? How does this affect your view of the incarnation?',
        'John the Baptist pointed away from himself to Christ (vv. 19–34). In what areas of your life can you learn to do the same?',
      ],
    },
    2: {
      bookId: 'John',
      chapter: 2,
      context:
        'John 2 records Jesus’ first public miracle — turning water into wine at the wedding in Cana of Galilee — and his dramatic cleansing of the temple in Jerusalem. Both events reveal aspects of Jesus’ messianic identity: his power over creation and his zeal for true worship. The chapter also introduces the Passover, linking Jesus to Israel’s redemptive story.',
      themes: [
        'Jesus’ Glory Revealed',
        'Faith Through Signs',
        'True Worship',
        'Zeal for God’s House',
        'New Covenant Foreshadowed',
      ],
      keyWords: [
        { english: 'Sign', original: 'σημεῖον', strongs: 'G4592' },
        { english: 'Manifested', original: 'φανερόω', strongs: 'G5319' },
        { english: 'Temple', original: 'ναός', strongs: 'G3485' },
        { english: 'Passover', original: 'πάσχα', strongs: 'G3957' },
        { english: 'Believed', original: 'πιστεύω', strongs: 'G4100' },
      ],
      crossReferences: [
        {
          bookId: 'Psalms',
          chapter: 69,
          verse: 9,
          preview: '“For the zeal of thine house hath eaten me up…” — quoted by the disciples as they witnessed the temple cleansing (v. 17).',
        },
        {
          bookId: 'Malachi',
          chapter: 3,
          verse: 1,
          preview: '“The Lord, whom ye seek, shall suddenly come to his temple…” — a prophecy of the Lord arriving at the temple.',
        },
        {
          bookId: 'Exodus',
          chapter: 12,
          verse: 1,
          endVerse: 14,
          preview: 'The institution of the Passover — the feast Jesus attends in Jerusalem, foreshadowing his own sacrifice.',
        },
      ],
      reflection: [
        'Jesus’ first miracle was at a wedding — an ordinary celebration. What does this tell you about where God reveals his glory?',
        'Jesus drove out the merchants from the temple out of zeal for God’s house. How does this challenge your own attitude toward worship?',
        '“Many believed in his name, when they saw the miracles which he did” (v. 23). Is your faith based on signs, or on who Jesus is?',
      ],
    },
    3: {
      bookId: 'John',
      chapter: 3,
      context:
        'John 3 contains Jesus’ profound conversation with Nicodemus, a Pharisee and ruler of the Jews, about being “born again.” It includes the most famous verse in all Scripture — John 3:16 — summarizing the Gospel message of God’s love and the gift of eternal life through faith in his Son. The chapter concludes with John the Baptist’s final testimony about Christ, emphasizing that “He must increase, but I must decrease” (v. 30).',
      themes: [
        'The New Birth',
        'Eternal Life',
        'God’s Love for the World',
        'Light and Judgment',
        'Christ’s Supreme Authority',
      ],
      keyWords: [
        { english: 'Born again', original: 'γεννάω ἄνωθεν', strongs: 'G1080' },
        { english: 'Spirit', original: 'πνεῦμα', strongs: 'G4151' },
        { english: 'Believe', original: 'πιστεύω', strongs: 'G4100' },
        { english: 'Eternal life', original: 'ζωὴ αἰώνιος', strongs: 'G2198' },
        { english: 'World', original: 'κόσμος', strongs: 'G2889' },
        { english: 'Light', original: 'φῶς', strongs: 'G5457' },
        { english: 'Judgment', original: 'κρίσις', strongs: 'G2920' },
      ],
      crossReferences: [
        {
          bookId: 'Numbers',
          chapter: 21,
          verse: 4,
          endVerse: 9,
          preview: '“As Moses lifted up the serpent in the wilderness…” — Jesus references this story in v. 14 to explain his own lifting up on the cross.',
        },
        {
          bookId: 'Ezekiel',
          chapter: 36,
          verse: 25,
          endVerse: 27,
          preview: '“I will sprinkle clean water upon you… a new spirit will I put within you.” — The Old Testament promise of new birth by the Spirit.',
        },
        {
          bookId: 'Romans',
          chapter: 5,
          verse: 8,
          preview: '“But God commendeth his love toward us, in that, while we were yet sinners, Christ died for us.” — Paul’s parallel to John 3:16.',
        },
      ],
      reflection: [
        'Nicodemus was a religious teacher, yet he struggled to understand the new birth. What does this reveal about the limits of religious knowledge?',
        '“God so loved the world” (v. 16) — how does the scope of God’s love challenge the way you see people you find hard to love?',
        'John the Baptist said, “He must increase, but I must decrease” (v. 30). What areas of your life need less of you and more of Christ?',
      ],
    },
    4: {
      bookId: 'John',
      chapter: 4,
      context:
        'John 4 records Jesus’ remarkable encounter with the Samaritan woman at Jacob’s well and the healing of the nobleman’s son. Jesus crosses ethnic, gender, and social barriers to offer “living water” to an outcast, demonstrating that the Gospel is for all people. The chapter also establishes that true worship is not about location but about worshiping “in spirit and in truth” (v. 24).',
      themes: [
        'Living Water',
        'Worship in Spirit and Truth',
        'The Messiah Revealed to Outsiders',
        'The Harvest Is Ready',
        'Faith Without Signs',
      ],
      keyWords: [
        { english: 'Living water', original: 'ὕδωρ ζῶν', strongs: 'G5204' },
        { english: 'Worship', original: 'προσκυνέω', strongs: 'G4352' },
        { english: 'Spirit', original: 'πνεῦμα', strongs: 'G4151' },
        { english: 'Messiah', original: 'Μεσσίας', strongs: 'G3323' },
        { english: 'Saviour', original: 'σωτήρ', strongs: 'G4990' },
        { english: 'Harvest', original: 'θερισμός', strongs: 'G2326' },
      ],
      crossReferences: [
        {
          bookId: 'Isaiah',
          chapter: 44,
          verse: 3,
          preview: '“For I will pour water upon him that is thirsty, and floods upon the dry ground.” — The promise of living water from God.',
        },
        {
          bookId: 'Jeremiah',
          chapter: 2,
          verse: 13,
          preview: '“They have forsaken me the fountain of living waters, and hewed them out cisterns.” — Israel’s rejection of God’s living water.',
        },
        {
          bookId: 'Genesis',
          chapter: 33,
          verse: 18,
          endVerse: 19,
          preview: 'Jacob settles near Shechem (Sychar) and buys land — the very location of Jesus’ encounter.',
        },
        {
          bookId: 'Micah',
          chapter: 5,
          verse: 2,
          preview: '“But thou, Bethlehem… out of thee shall he come forth unto me that is to be ruler in Israel.” — The Messianic expectation the woman references.',
        },
      ],
      reflection: [
        'Jesus broke social norms to speak with the Samaritan woman. Who are the “outsiders” in your world that you are reluctant to reach out to?',
        '“The true worshippers shall worship the Father in spirit and in truth” (v. 23). What does worship look like when it is not bound to a place or routine?',
        'The woman left her waterpot and ran to tell her village about Jesus (v. 28). What “waterpot” might you need to leave behind to share Christ with others?',
      ],
    },
    5: {
      bookId: 'John',
      chapter: 5,
      context:
        'John 5 records Jesus’ healing of the invalid at the pool of Bethesda and his subsequent teaching about his unique relationship with the Father. This chapter marks a turning point — the healing on the Sabbath provokes growing opposition from the Jewish leaders. Jesus responds by explaining his authority to give life, to judge, and to be honored equally with the Father, supported by multiple witnesses.',
      themes: [
        'Jesus’ Divine Authority',
        'The Father and the Son',
        'Resurrection and Judgment',
        'Witnesses to Christ',
        'Scripture Testifies of Jesus',
      ],
      keyWords: [
        { english: 'Life', original: 'ζωή', strongs: 'G2198' },
        { english: 'Judgment', original: 'κρίσις', strongs: 'G2920' },
        { english: 'Witness', original: 'μαρτυρία', strongs: 'G3141' },
        { english: 'Honor', original: 'τιμή', strongs: 'G5092' },
        { english: 'Will', original: 'θέλημα', strongs: 'G2307' },
      ],
      crossReferences: [
        {
          bookId: 'Deuteronomy',
          chapter: 18,
          verse: 15,
          preview: '“The Lord thy God will raise up unto thee a Prophet from the midst of thee…” — Moses wrote of Christ (v. 46).',
        },
        {
          bookId: 'Daniel',
          chapter: 12,
          verse: 2,
          preview: '“Many of them that sleep in the dust of the earth shall awake…” — The Old Testament hope of resurrection.',
        },
        {
          bookId: 'Matthew',
          chapter: 28,
          verse: 18,
          preview: '“All power is given unto me in heaven and in earth.” — The risen Christ’s declaration of his authority.',
        },
      ],
      reflection: [
        'The invalid had been waiting 38 years for healing (v. 5). Is there a long-standing struggle in your life where you have stopped expecting God to move?',
        'Jesus said, “Search the scriptures; for in them ye think ye have eternal life: and they are they which testify of me” (v. 39). Are you reading Scripture to find Jesus, or just to gain knowledge?',
        '“I can of mine own self do nothing” (v. 30). How does Jesus’ complete dependence on the Father model the life of faith you are called to live?',
      ],
    },
  },
};

/**
 * Get passage study data for a specific book and chapter.
 * Returns null if no seed data exists.
 */
export function getPassageStudy(
  bookId: string,
  chapter: number
): PassageStudyData | null {
  const book = PASSAGE_STUDIES[bookId];
  if (!book) return null;
  return book[chapter] ?? null;
}
