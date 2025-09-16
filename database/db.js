import * as SQLite from 'expo-sqlite';

let dbPromise = null;

export async function getDb() {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync('fishbowl.db');
  }
  return dbPromise;
}
export async function resetDecksTable() {
  const db = await getDb();
  // Drop the table if it exists
  await db.runAsync('DROP TABLE IF EXISTS decks;');
  // Recreate the table with number_of_cards_in_bowl
  await db.runAsync('CREATE TABLE IF NOT EXISTS decks (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, description TEXT, is_favorite INTEGER, in_bowl INTEGER, number_of_cards INTEGER DEFAULT 0, number_of_cards_in_bowl INTEGER DEFAULT 0, created_at TEXT, updated_at TEXT);');
  return true;
}
export async function resetCardsTable() {
  const db = await getDb();
  // Drop the table if it exists
  await db.runAsync('DROP TABLE IF EXISTS cards;');
  // Recreate the table with in_bowl column
  await db.runAsync('CREATE TABLE IF NOT EXISTS cards (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, description TEXT, deck_id INTEGER, in_bowl INTEGER DEFAULT 0, created_at TEXT, updated_at TEXT);');
  return true;
}

export async function getAllDecks() {
  const db = await getDb();
  const result = await db.getAllAsync('SELECT * FROM decks;');
  return result;
}
export async function getAllCards() {
  const db = await getDb();
  const result = await db.getAllAsync('SELECT * FROM cards;');
  return result;
}

export async function getCardsInBowl() {
  const db = await getDb();
  const result = await db.getAllAsync('SELECT * FROM cards WHERE in_bowl = 1;');
  return result;
}
// Update a deck's title and/or favorite by ID, including number_of_cards_in_bowl
export async function updateDeckTitle(id, newTitle) {
  const db = await getDb();
  if (newTitle === undefined) return false;
  await db.runAsync('UPDATE decks SET title = ? WHERE id = ?;', [newTitle, id]);
  return true;
}

export async function updateDeckFavorite(id, is_favorite) {
  const db = await getDb();
  if (typeof is_favorite !== 'number') return false;
  await db.runAsync('UPDATE decks SET is_favorite = ? WHERE id = ?;', [is_favorite, id]);
  return true;
}

// Add a deck to the bowl by adding all its cards to the bowl
export async function addDeckToBowl(id) {
  const db = await getDb();
  // Update all cards in one query
  await db.runAsync('UPDATE cards SET in_bowl = 1 WHERE deck_id = ?;', [id]);
  // Update deck's number_of_cards_in_bowl once
  await db.runAsync(
    `UPDATE decks SET number_of_cards_in_bowl = (SELECT COUNT(*) FROM cards WHERE deck_id = ? AND in_bowl = 1) WHERE id = ?;`,
    [id, id]
  );
  await updateDeckInBowlStatus(id);
  return true;
}

// Remove a deck from the bowl by removing all its cards from the bowl
export async function removeDeckFromBowl(id) {
  const db = await getDb();
  // Update all cards in one query
  await db.runAsync('UPDATE cards SET in_bowl = 0 WHERE deck_id = ?;', [id]);
  // Update deck's number_of_cards_in_bowl once
  await db.runAsync(
    `UPDATE decks SET number_of_cards_in_bowl = 0 WHERE id = ?;`,
    [id]
  );
  await updateDeckInBowlStatus(id);
  return true;
}

export async function updateDeckNumberOfCards(id, number_of_cards) {
  const db = await getDb();
  if (typeof number_of_cards !== 'number') return false;
  await db.runAsync('UPDATE decks SET number_of_cards = ? WHERE id = ?;', [number_of_cards, id]);
  return true;

  
}

export async function moveCardToDeck(cardId, targetDeckId) {
  const db = await getDb();
  // Get current deck_id before moving
  const card = await db.getFirstAsync('SELECT deck_id FROM cards WHERE id = ?;', [cardId]);
  if (!card) return false;
  const oldDeckId = card.deck_id;
  // Move card
  await db.runAsync('UPDATE cards SET deck_id = ? WHERE id = ?;', [targetDeckId, cardId]);
  // Update counts for both decks
  await db.runAsync(
    `UPDATE decks SET number_of_cards = (SELECT COUNT(*) FROM cards WHERE deck_id = ?) WHERE id = ?;`,
    [targetDeckId, targetDeckId]
  );
  await db.runAsync(
    `UPDATE decks SET number_of_cards = (SELECT COUNT(*) FROM cards WHERE deck_id = ?) WHERE id = ?;`,
    [oldDeckId, oldDeckId]
  );
  await db.runAsync(
    `UPDATE decks SET number_of_cards_in_bowl = (SELECT COUNT(*) FROM cards WHERE deck_id = ? AND in_bowl = 1) WHERE id = ?;`,
    [targetDeckId, targetDeckId]
  );
  await db.runAsync(
    `UPDATE decks SET number_of_cards_in_bowl = (SELECT COUNT(*) FROM cards WHERE deck_id = ? AND in_bowl = 1) WHERE id = ?;`,
    [oldDeckId, oldDeckId]
  );
  return true;
}

export async function updateDeckNumberOfCardsInBowl(id, number_of_cards_in_bowl) {
  const db = await getDb();
  if (typeof number_of_cards_in_bowl !== 'number') return false;
  await db.runAsync('UPDATE decks SET number_of_cards_in_bowl = ? WHERE id = ?;', [number_of_cards_in_bowl, id]);
  return true;
}
// Delete a deck by ID
export async function deleteDeckById(id) {
    const db = await getDb();
    // Delete all cards associated with the deck
    await db.runAsync('DELETE FROM cards WHERE deck_id = ?;', [id]);
    // Delete the deck itself
    await db.runAsync('DELETE FROM decks WHERE id = ?;', [id]);
    return true;
}
// Update a card's title by ID
export async function updateCardTitle(id, newTitle) {
  const db = await getDb();
  const card = await db.getFirstAsync('SELECT deck_id FROM cards WHERE id = ?;', [id]);
  if (!card) return false;
  await db.runAsync('UPDATE cards SET title = ? WHERE id = ?;', [newTitle, id]);
  return true;
}

// Update a card's description by ID
export async function updateCardDescription(id, newDescription) {
  const db = await getDb();
  const card = await db.getFirstAsync('SELECT deck_id FROM cards WHERE id = ?;', [id]);
  if (!card) return false;
  await db.runAsync('UPDATE cards SET description = ? WHERE id = ?;', [newDescription, id]);
  return true;
}

// Add a card to the bowl (set in_bowl = 1) by card ID and update deck's bowl counts
export async function addCardToBowl(id) {
  const db = await getDb();
  const card = await db.getFirstAsync('SELECT deck_id FROM cards WHERE id = ?;', [id]);
  if (!card) return false;
  await db.runAsync('UPDATE cards SET in_bowl = 1 WHERE id = ?;', [id]);
  // Update deck's number_of_cards_in_bowl and in_bowl status
  await db.runAsync(
    `UPDATE decks SET number_of_cards_in_bowl = (SELECT COUNT(*) FROM cards WHERE deck_id = ? AND in_bowl = 1) WHERE id = ?;`,
    [card.deck_id, card.deck_id]
  );
  await updateDeckInBowlStatus(card.deck_id);
  return true;
}

/**
 * Remove a card from the bowl (set in_bowl = 0) by card ID.
 * Also updates the deck's number_of_cards_in_bowl and in_bowl status.
 * @param {number} id - Card ID
 * @returns {boolean} True if updated, false if not found
 */
export async function removeCardFromBowl(id) {
  const db = await getDb();
  const card = await db.getFirstAsync('SELECT deck_id FROM cards WHERE id = ?;', [id]);
  if (!card) return false;
  await db.runAsync('UPDATE cards SET in_bowl = 0 WHERE id = ?;', [id]);
  await db.runAsync(
    `UPDATE decks SET number_of_cards_in_bowl = (SELECT COUNT(*) FROM cards WHERE deck_id = ? AND in_bowl = 1) WHERE id = ?;`,
    [card.deck_id, card.deck_id]
  );
  await updateDeckInBowlStatus(card.deck_id);
  return true;
}

  // Delete a card by ID
export async function deleteCardById(id) {
  const db = await getDb();
  // Get the deck_id and in_bowl before deleting the card
  const card = await db.getFirstAsync('SELECT deck_id, in_bowl FROM cards WHERE id = ?;', [id]);
  await db.runAsync('DELETE FROM cards WHERE id = ?;', [id]);
  // Update number_of_cards in decks table
  if (card && card.deck_id) {
    await db.runAsync(
      `UPDATE decks SET number_of_cards = (SELECT COUNT(*) FROM cards WHERE deck_id = ?) WHERE id = ?;`,
      [card.deck_id, card.deck_id]
    );
    // Update number_of_cards_in_bowl in decks table
    await db.runAsync(
      `UPDATE decks SET number_of_cards_in_bowl = (SELECT COUNT(*) FROM cards WHERE deck_id = ? AND in_bowl = 1) WHERE id = ?;`,
      [card.deck_id, card.deck_id]
    );
  }
  return true;
}
/**
 * Insert a new Deck.
 * @param {Object} deck - { title, description, is_favorite, in_bowl, number_of_cards }
 * @returns {Object} The inserted deck row.
 */
export async function insertDeck({
  title,
  description = '',
  is_favorite = 0,
  in_bowl = 0,
  number_of_cards = 0,
  number_of_cards_in_bowl = 0,
  created_at = new Date(),
  updated_at = new Date(),
}) {
  const db = await getDb();
  await db.runAsync(
    `CREATE TABLE IF NOT EXISTS decks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      is_favorite INTEGER DEFAULT 0,
      in_bowl INTEGER DEFAULT 0,
      number_of_cards INTEGER DEFAULT 0,
      number_of_cards_in_bowl INTEGER DEFAULT 0,
      created_at TEXT,
      updated_at TEXT
    );`
  );
  await db.runAsync(
    `INSERT INTO decks (title, description, is_favorite, in_bowl, number_of_cards, number_of_cards_in_bowl, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
    [title, description, is_favorite, in_bowl, number_of_cards, number_of_cards_in_bowl, created_at.toISOString(), updated_at.toISOString()]
  );
  const result = await db.getAllAsync('SELECT * FROM decks ORDER BY id DESC LIMIT 1;');
  return result[0];
}
// Check if a deck with the same title exists
export async function deckExists(title) {
  const db = await getDb();
  const result = await db.getAllAsync('SELECT id FROM decks WHERE title = ?;', [title]);
  return result.length > 0;
}
// Check if a card with the same title and deck_id exists
export async function cardExists(deck_id, title) {
  const db = await getDb();
  const result = await db.getAllAsync('SELECT id FROM cards WHERE deck_id = ? AND title = ?;', [deck_id, title]);
  return result.length > 0;
}
export async function anyDecksExist() {
  const db = await getDb();
  const result = await db.getAllAsync('SELECT id FROM decks LIMIT 1;');
  return result.length > 0;
}
/**
 * Insert a new Card for a given deck_id.
 * @param {Object} card - { deck_id, title, description, in_bowl }
 * @returns {Object} The inserted card row.
 */
export async function insertCard({
  deck_id,
  title,
  description = '',
  in_bowl = 0,
  created_at = new Date(),
  updated_at = new Date(),
}) {
  const db = await getDb();
  await db.runAsync(
    `CREATE TABLE IF NOT EXISTS cards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      deck_id INTEGER,
      title TEXT NOT NULL,
      description TEXT,
      in_bowl INTEGER DEFAULT 0,
      created_at TEXT,
      updated_at TEXT,
      FOREIGN KEY(deck_id) REFERENCES decks(id)
    );`
  );
  await db.runAsync(
    `INSERT INTO cards (deck_id, title, description, in_bowl, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?);`,
    [deck_id, title, description, in_bowl, created_at.toISOString(), updated_at.toISOString()]
  );
  // Update number_of_cards in decks table
  await db.runAsync(
    `UPDATE decks SET number_of_cards = (SELECT COUNT(*) FROM cards WHERE deck_id = ?) WHERE id = ?;`,
    [deck_id, deck_id]
  );
  // Update number_of_cards_in_bowl in decks table
  await db.runAsync(
    `UPDATE decks SET number_of_cards_in_bowl = (SELECT COUNT(*) FROM cards WHERE deck_id = ? AND in_bowl = 1) WHERE id = ?;`,
    [deck_id, deck_id]
  );
  const result = await db.getAllAsync('SELECT * FROM cards ORDER BY id DESC LIMIT 1;');
  return result[0];
}

export async function getCardsByDeckId(deck_id) {
  const db = await getDb();
  const result = await db.getAllAsync('SELECT * FROM cards WHERE deck_id = ?;', [deck_id]);
  return result;
}

export async function createDecksTableIfNotExists() {
  const db = await getDb();
  await db.runAsync(
    `CREATE TABLE IF NOT EXISTS decks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      is_favorite INTEGER DEFAULT 0,
      in_bowl INTEGER DEFAULT 0,
      number_of_cards INTEGER DEFAULT 0,
      number_of_cards_in_bowl INTEGER DEFAULT 0,
      created_at TEXT,
      updated_at TEXT
    );`
  );
}

export async function createCardsTableIfNotExists() {
  const db = await getDb();
  await db.runAsync(
    `CREATE TABLE IF NOT EXISTS cards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      deck_id INTEGER,
      title TEXT NOT NULL,
      description TEXT,
      in_bowl INTEGER DEFAULT 0,
      created_at TEXT,
      updated_at TEXT,
      FOREIGN KEY(deck_id) REFERENCES decks(id)
    );`
  );
}

 //----------------------------------TEAMS------------------------------------------

// Create Teams table if not exists
export async function createTeamsTableIfNotExists() {
  const db = await getDb();
  await db.runAsync(
  `CREATE TABLE IF NOT EXISTS teams (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    team INTEGER,
    name TEXT,
    score INTEGER DEFAULT 0,
    UNIQUE(team, name)
  );`
);
}

export async function resetTeamsTable() {
  const db = await getDb();
  await db.runAsync('DROP TABLE IF EXISTS teams;');
  await db.runAsync(
  `CREATE TABLE IF NOT EXISTS teams (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    team INTEGER,
    name TEXT,
    score INTEGER DEFAULT 0,
    UNIQUE(team, name)
  );`
);
  return true;
}

// Insert a team member
export async function insertTeamMember({ team, name, score = 0 }) {
  const db = await getDb();
  await db.runAsync(
    `INSERT OR IGNORE INTO teams (team, name, score) VALUES (?, ?, ?);`,
    [team, name, score]
  );
  const result = await db.getAllAsync('SELECT * FROM teams WHERE team = ? AND name = ?;', [team, name]);
  return result[0];
}

// Delete a team member by team and name
export async function deleteTeamMember(team, name) {
  const db = await getDb();
  await createTeamsTableIfNotExists();
  await db.runAsync(
    `DELETE FROM teams WHERE team = ? AND name = ?;`,
    [team, name]
  );
  return true;
}

// Update a team member's info by team and name
export async function updateTeamMember(team, name, updatedFields) {
  const db = await getDb();
  await createTeamsTableIfNotExists();
  const sets = [];
  const values = [];
  if (updatedFields.name !== undefined) {
    sets.push('name = ?');
    values.push(updatedFields.name);
  }
  if (updatedFields.score !== undefined) {
    sets.push('score = ?');
    values.push(updatedFields.score);
  }
  if (sets.length === 0) return false;
  values.push(team, name);
  await db.runAsync(
    `UPDATE teams SET ${sets.join(', ')} WHERE team = ? AND name = ?;`,
    values
  );
  return true;
}

// Get all team members for a given team number
export async function getAllTeamMembers(team) {
  const db = await getDb();
  await createTeamsTableIfNotExists();
  const result = await db.getAllAsync(
    `SELECT * FROM teams WHERE team = ?;`,
    [team]
  );
  return result;
}
// Check if a team member exists by team and name
export async function teamMemberExists(team, name) {
  const db = await getDb();
  await createTeamsTableIfNotExists();
  const result = await db.getAllAsync(
    `SELECT id FROM teams WHERE team = ? AND name = ?;`,
    [team, name]
  );
  return result.length > 0;
}

/**
 * Update deck's in_bowl property based on its cards.
 * Sets in_bowl = 1 if any card in the deck is in_bowl = 1, else sets to 0.
 */
export async function updateDeckInBowlStatus(deck_id) {
  const db = await getDb();
  const count = await db.getFirstAsync(
    'SELECT COUNT(*) as cnt FROM cards WHERE deck_id = ? AND in_bowl = 1;',
    [deck_id]
  );
  const inBowl = count && count.cnt > 0 ? 1 : 0;
  await db.runAsync('UPDATE decks SET in_bowl = ? WHERE id = ?;', [inBowl, deck_id]);
  return inBowl;
}