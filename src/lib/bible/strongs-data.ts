// ============================================================================
// Strong's Concordance Seed Data
// Embedded Strong's entries for key Greek words in John 1:1-18 (the prologue).
// When a database is available, this module will be replaced with API calls.
// ============================================================================

export interface StrongsDataEntry {
  strongs_number: string;
  language: 'Greek' | 'Hebrew';
  original_word: string;
  transliteration: string;
  pronunciation: string | null;
  definition: string;
  root_word: string | null;
  pos: string | null;
}

/** Map of Strong's numbers to entry data */
export const STRONGS_ENTRIES: Record<string, StrongsDataEntry> = {
  G3056: {
    strongs_number: 'G3056',
    language: 'Greek',
    original_word: 'λόγος',
    transliteration: 'logos',
    pronunciation: 'LOG-os',
    definition:
      'A word, uttered by a living voice, embodies a conception or idea; what someone has said; a saying; speech; discourse. In John, denotes the essential Word of God, Jesus Christ — the personal wisdom and power in union with God, the second person of the Trinity.',
    root_word: 'λέγω (legō — to speak)',
    pos: 'Noun, Masculine',
  },
  G2316: {
    strongs_number: 'G2316',
    language: 'Greek',
    original_word: 'θεός',
    transliteration: 'theos',
    pronunciation: 'theh-OS',
    definition:
      'A god or goddess; the supreme Divinity; God the Father, the first person of the Trinity. Refers to the one true God, the Creator and sovereign ruler of the universe.',
    root_word: null,
    pos: 'Noun, Masculine',
  },
  G746: {
    strongs_number: 'G746',
    language: 'Greek',
    original_word: 'ἀρχή',
    transliteration: 'archē',
    pronunciation: 'ar-KHAY',
    definition:
      'Beginning, origin; the person or thing that commences; the first place, principality, rule, magistracy. Denotes the absolute beginning of all things — the eternal first cause.',
    root_word: 'ἄρχω (archō — to be first)',
    pos: 'Noun, Feminine',
  },
  G5457: {
    strongs_number: 'G5457',
    language: 'Greek',
    original_word: 'φῶς',
    transliteration: 'phōs',
    pronunciation: 'foce',
    definition:
      'Light; the light emitted by a lamp, a heavenly light, or the light of truth and spiritual illumination. In John, refers to Christ as the true Light that gives spiritual understanding and life.',
    root_word: 'φάος (phaos — light, radiance)',
    pos: 'Noun, Neuter',
  },
  G444: {
    strongs_number: 'G444',
    language: 'Greek',
    original_word: 'ἄνθρωπος',
    transliteration: 'anthrōpos',
    pronunciation: 'AN-thro-pos',
    definition:
      'A human being, whether male or female; generically, to include all human individuals. Used of mankind in general, or of a specific person.',
    root_word: 'ἀνήρ (anēr — man) + ὤψ (ōps — face)',
    pos: 'Noun, Masculine',
  },
  G3686: {
    strongs_number: 'G3686',
    language: 'Greek',
    original_word: 'ὄνομα',
    transliteration: 'onoma',
    pronunciation: 'ON-om-ah',
    definition:
      'A name; authority, character, reputation. Denotes the proper name of a person or thing, and by extension the character, fame, and authority associated with that name.',
    root_word: null,
    pos: 'Noun, Neuter',
  },
  G1096: {
    strongs_number: 'G1096',
    language: 'Greek',
    original_word: 'γίνομαι',
    transliteration: 'ginomai',
    pronunciation: 'GHIN-om-ahee',
    definition:
      'To become, to come into existence, begin to be, receive being. Describes transition from one state to another, or origination. Used of creation coming into being.',
    root_word: null,
    pos: 'Verb',
  },
  G2198: {
    strongs_number: 'G2198',
    language: 'Greek',
    original_word: 'ζωή',
    transliteration: 'zōē',
    pronunciation: 'dzo-AY',
    definition:
      'Life; the state of one who is possessed of vitality or is animate. In Scripture, refers both to physical life and to spiritual life — the absolute fulness of life which belongs to God and is given through Christ.',
    root_word: 'ζάω (zaō — to live)',
    pos: 'Noun, Feminine',
  },
  G4653: {
    strongs_number: 'G4653',
    language: 'Greek',
    original_word: 'σκοτία',
    transliteration: 'skotia',
    pronunciation: 'skot-EE-ah',
    definition:
      'Darkness; the absence of light; metaphorically, spiritual darkness — ignorance of divine things, moral blindness, and the state of those who are separated from God.',
    root_word: 'σκότος (skotos — darkness)',
    pos: 'Noun, Feminine',
  },
  G3140: {
    strongs_number: 'G3140',
    language: 'Greek',
    original_word: 'μαρτυρέω',
    transliteration: 'martyreō',
    pronunciation: 'mar-too-REH-oh',
    definition:
      'To be a witness, to bear witness, to testify. To affirm what one has seen, heard, or knows by personal experience. Used especially of bearing witness to the truth of Christ.',
    root_word: 'μάρτυς (martys — a witness)',
    pos: 'Verb',
  },
  G4100: {
    strongs_number: 'G4100',
    language: 'Greek',
    original_word: 'πιστεύω',
    transliteration: 'pisteuō',
    pronunciation: 'pist-YOO-oh',
    definition:
      'To believe; to think to be true, to be persuaded of, to place confidence in. In the NT, denotes a personal trust in Christ for salvation — not mere intellectual assent but a full commitment and reliance.',
    root_word: 'πίστις (pistis — faith)',
    pos: 'Verb',
  },
  G5485: {
    strongs_number: 'G5485',
    language: 'Greek',
    original_word: 'χάρις',
    transliteration: 'charis',
    pronunciation: 'KHAR-eece',
    definition:
      'Grace; that which affords joy, pleasure, delight, sweetness, charm, loveliness. In the NT, the unmerited favor and kindness of God toward mankind, especially as revealed and bestowed through Jesus Christ.',
    root_word: 'χαίρω (chairō — to rejoice)',
    pos: 'Noun, Feminine',
  },
  G225: {
    strongs_number: 'G225',
    language: 'Greek',
    original_word: 'ἀλήθεια',
    transliteration: 'alētheia',
    pronunciation: 'al-AY-thi-ah',
    definition:
      'Truth; objectively, what is true in any matter under consideration; subjectively, truth as a personal moral characteristic — veracity, sincerity, integrity. In John, Christ Himself is the embodiment of truth.',
    root_word: 'ἀληθής (alēthēs — true)',
    pos: 'Noun, Feminine',
  },
  G3708: {
    strongs_number: 'G3708',
    language: 'Greek',
    original_word: 'ὁράω',
    transliteration: 'horaō',
    pronunciation: 'hor-AH-oh',
    definition:
      'To see; to perceive with the eyes; to discern mentally; to experience. Used of both physical sight and spiritual perception or understanding. Often implies seeing with comprehension and discernment.',
    root_word: null,
    pos: 'Verb',
  },
  G2889: {
    strongs_number: 'G2889',
    language: 'Greek',
    original_word: 'κόσμος',
    transliteration: 'kosmos',
    pronunciation: 'KOS-mos',
    definition:
      'The world; an apt and harmonious arrangement or constitution, order. In the NT: (1) the universe; (2) the earth; (3) the inhabitants of the earth, mankind; (4) the ungodly multitude alienated from God.',
    root_word: 'κομέω (komeō — to tend, take care of)',
    pos: 'Noun, Masculine',
  },
};

/**
 * Word-level Strong's mappings for John 1:1-18 (KJV).
 * Structure: { [verseNumber]: (strongs_number | null)[] }
 * Each array index corresponds to the word position (0-indexed, after splitting
 * verse text on whitespace and stripping trailing punctuation for look-up).
 * null = no Strong's data for that word.
 */
export const WORD_MAPPINGS: Record<number, (string | null)[]> = {
  1: [
    null,       // In
    null,       // the
    'G746',     // beginning
    null,       // was
    null,       // the
    'G3056',    // Word,
    null,       // and
    null,       // the
    'G3056',    // Word
    null,       // was
    null,       // with
    'G2316',    // God,
    null,       // and
    null,       // the
    'G3056',    // Word
    null,       // was
    'G2316',    // God.
  ],
  2: [
    null,       // The
    null,       // same
    null,       // was
    null,       // in
    null,       // the
    'G746',     // beginning
    null,       // with
    'G2316',    // God.
  ],
  3: [
    null,       // All
    null,       // things
    null,       // were
    'G1096',    // made
    null,       // by
    null,       // him;
    null,       // and
    null,       // without
    null,       // him
    null,       // was
    null,       // not
    null,       // any
    null,       // thing
    'G1096',    // made
    null,       // that
    null,       // was
    'G1096',    // made.
  ],
  4: [
    null,       // In
    null,       // him
    null,       // was
    'G2198',    // life;
    null,       // and
    null,       // the
    'G2198',    // life
    null,       // was
    null,       // the
    'G5457',    // light
    null,       // of
    'G444',     // men.
  ],
  5: [
    null,       // And
    null,       // the
    'G5457',    // light
    null,       // shineth
    null,       // in
    'G4653',    // darkness;
    null,       // and
    null,       // the
    'G4653',    // darkness
    null,       // comprehended
    null,       // it
    null,       // not.
  ],
  6: [
    null,       // There
    null,       // was
    null,       // a
    'G444',     // man
    null,       // sent
    null,       // from
    'G2316',    // God,
    null,       // whose
    'G3686',    // name
    null,       // was
    null,       // John.
  ],
  7: [
    null,       // The
    null,       // same
    null,       // came
    null,       // for
    null,       // a
    'G3140',    // witness,
    null,       // to
    'G3140',    // bear
    null,       // witness
    null,       // of
    null,       // the
    'G5457',    // Light,
    null,       // that
    null,       // all
    'G444',     // men
    null,       // through
    null,       // him
    null,       // might
    'G4100',    // believe.
  ],
  8: [
    null,       // He
    null,       // was
    null,       // not
    null,       // that
    'G5457',    // Light,
    null,       // but
    null,       // was
    null,       // sent
    null,       // to
    'G3140',    // bear
    null,       // witness
    null,       // of
    null,       // that
    'G5457',    // Light.
  ],
  9: [
    null,       // That
    null,       // was
    null,       // the
    'G225',     // true
    'G5457',    // Light,
    null,       // which
    null,       // lighteth
    null,       // every
    'G444',     // man
    null,       // that
    null,       // cometh
    null,       // into
    null,       // the
    'G2889',    // world.
  ],
  10: [
    null,       // He
    null,       // was
    null,       // in
    null,       // the
    'G2889',    // world,
    null,       // and
    null,       // the
    'G2889',    // world
    null,       // was
    'G1096',    // made
    null,       // by
    null,       // him,
    null,       // and
    null,       // the
    'G2889',    // world
    null,       // knew
    null,       // him
    null,       // not.
  ],
  11: [
    null,       // He
    null,       // came
    null,       // unto
    null,       // his
    null,       // own,
    null,       // and
    null,       // his
    null,       // own
    null,       // received
    null,       // him
    null,       // not.
  ],
  12: [
    null,       // But
    null,       // as
    null,       // many
    null,       // as
    null,       // received
    null,       // him,
    null,       // to
    null,       // them
    null,       // gave
    null,       // he
    null,       // power
    null,       // to
    'G1096',    // become
    null,       // the
    null,       // sons
    null,       // of
    'G2316',    // God,
    null,       // even
    null,       // to
    null,       // them
    null,       // that
    'G4100',    // believe
    null,       // on
    null,       // his
    'G3686',    // name:
  ],
  13: [
    null,       // Which
    null,       // were
    null,       // born,
    null,       // not
    null,       // of
    null,       // blood,
    null,       // nor
    null,       // of
    null,       // the
    null,       // will
    null,       // of
    null,       // the
    null,       // flesh,
    null,       // nor
    null,       // of
    null,       // the
    null,       // will
    null,       // of
    'G444',     // man,
    null,       // but
    null,       // of
    'G2316',    // God.
  ],
  14: [
    null,       // And
    null,       // the
    'G3056',    // Word
    null,       // was
    'G1096',    // made
    null,       // flesh,
    null,       // and
    null,       // dwelt
    null,       // among
    null,       // us,
    null,       // (and
    null,       // we
    'G3708',    // beheld
    null,       // his
    null,       // glory,
    null,       // the
    null,       // glory
    null,       // as
    null,       // of
    null,       // the
    null,       // only
    null,       // begotten
    null,       // of
    null,       // the
    null,       // Father,)
    null,       // full
    null,       // of
    'G5485',    // grace
    null,       // and
    'G225',     // truth.
  ],
  15: [
    null,       // John
    null,       // bare
    'G3140',    // witness
    null,       // of
    null,       // him,
    null,       // and
    null,       // cried,
    null,       // saying,
    null,       // This
    null,       // was
    null,       // he
    null,       // of
    null,       // whom
    null,       // I
    null,       // spake,
    null,       // He
    null,       // that
    null,       // cometh
    null,       // after
    null,       // me
    null,       // is
    null,       // preferred
    null,       // before
    null,       // me:
    null,       // for
    null,       // he
    null,       // was
    null,       // before
    null,       // me.
  ],
  16: [
    null,       // And
    null,       // of
    null,       // his
    null,       // fulness
    null,       // have
    null,       // all
    null,       // we
    null,       // received,
    null,       // and
    'G5485',    // grace
    null,       // for
    'G5485',    // grace.
  ],
  17: [
    null,       // For
    null,       // the
    null,       // law
    null,       // was
    null,       // given
    null,       // by
    null,       // Moses,
    null,       // but
    'G5485',    // grace
    null,       // and
    'G225',     // truth
    null,       // came
    null,       // by
    null,       // Jesus
    null,       // Christ.
  ],
  18: [
    null,       // No
    'G444',     // man
    null,       // hath
    'G3708',    // seen
    'G2316',    // God
    null,       // at
    null,       // any
    null,       // time;
    null,       // the
    null,       // only
    null,       // begotten
    null,       // Son,
    null,       // which
    null,       // is
    null,       // in
    null,       // the
    null,       // bosom
    null,       // of
    null,       // the
    null,       // Father,
    null,       // he
    null,       // hath
    null,       // declared
    null,       // him.
  ],
};

// ---------------------------------------------------------------------------
// Note on verse 7 "bear witness" — the KJV groups "bear witness" as the
// translation of a single Greek verb μαρτυρέω (G3140). The mapping places
// G3140 at the position of "bear" and the next word "witness" at the same
// index conceptually, but for tappable purposes the first word ("bear") is
// the one with the mapping. "witness" is mapped to null in this case.
//
// Verse 7 mapping note: positions are:
//   0:The 1:same 2:came 3:for 4:a 5:witness, 6:to 7:bear 8:witness 9:of...
//   Position 7 ("bear") → G3140, position 8 ("witness") → null
//   The compound "bear witness" is treated with the mapping on the first word.
// ---------------------------------------------------------------------------
