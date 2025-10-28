// File: gppChatbot.js

export class GppChatbot {
  /**
   * A set of common "stop words" to ignore during matching.
   * This improves accuracy by focusing on meaningful keywords.
   */
  static STOP_WORDS = new Set([
    'i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves', 'you', 'your',
    'yours', 'he', 'him', 'his', 'she', 'her', 'it', 'its', 'they', 'them',
    'their', 'what', 'which', 'who', 'whom', 'this', 'that', 'these', 'those',
    'am', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has',
    'had', 'having', 'do', 'does', 'did', 'doing', 'a', 'an', 'the', 'and',
    'but', 'if', 'or', 'because', 'as', 'until', 'while', 'of', 'at', 'by',
    'for', 'with', 'about', 'against', 'between', 'into', 'through', 'during',
    'before', 'after', 'above', 'below', 'to', 'from', 'up', 'down', 'in',
    'out', 'on', 'off', 'over', 'under', 'again', 'further', 'then', 'once',
    'here', 'there', 'when', 'where', 'why', 'how', 'all', 'any', 'both',
    'each', 'few', 'more', 'most', 'other', 'some', 'such', 'no', 'nor',
    'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 'can', 'will',
    'just', 'don', 'should', 'now', 'get', 'can', 'how', 'what', 'when',
    'where', 'tell', 'me', 'about', 'info', 'information', 'details'
  ]);

  /**
   * Initializes the chatbot and "indexes" the knowledge base.
   * @param {Array<Object>} kbData - The array of Q&A objects from kb.json.
   */
  constructor(kbData) {
    this.kb = kbData.map(entry => ({
      ...entry,
      // Create a "keyword" list for each question for fast matching
      keywords: this._normalizeAndTokenize(entry.question)
    }));
  }

  /**
   * The core "NLP" function.
   * Cleans and breaks text down into meaningful keywords.
   * @param {string} text - The text to process.
   * @returns {Array<string>} A list of keywords.
   */
  _normalizeAndTokenize(text) {
    return text
      .toLowerCase() // 1. Go to lowercase
      .replace(/[^\w\s]/g, '') // 2. Remove punctuation
      .split(/\s+/) // 3. Split into words
      .filter(word => word.length > 1 && !GppChatbot.STOP_WORDS.has(word)); // 4. Remove stop words
  }

  /**
   * Calculates a match score between user keywords and entry keywords.
   * The score is (number of matching words) / (number of user's keywords).
   * A score of 1.0 is a perfect match.
   * @param {Array<string>} userKeywords
   * @param {Array<string>} entryKeywords
   * @returns {number} A score between 0 and 1.
   */
  _calculateMatchScore(userKeywords, entryKeywords) {
    if (userKeywords.length === 0) return 0;

    const matchingWords = userKeywords.filter(word => entryKeywords.includes(word));
    return matchingWords.length / userKeywords.length;
  }

  /**
   * The main public method. Takes user input and finds the best answer.
   * @param {string} userInput - The user's question.
   * @param {number} [confidenceThreshold=0.5] - The minimum score (0-1) to be confident.
   * @returns {string} The best answer or a fallback message.
   */
  query(userInput, confidenceThreshold = 0.5) {
    const userKeywords = this._normalizeAndTokenize(userInput);

    if (userKeywords.length === 0) {
      return "I'm sorry, I don't understand. Can you please rephrase your question?";
    }

    let scores = [];
    for (const entry of this.kb) {
      scores.push({
        score: this._calculateMatchScore(userKeywords, entry.keywords),
        entry: entry,
      });
    }

    // Sort by highest score
    scores.sort((a, b) => b.score - a.score);

    const bestScore = scores[0].score;
    
    if (bestScore < confidenceThreshold) {
      return "I'm sorry, I don't have that information. Please try a different question.";
    }

    // Check for ambiguity (multiple entries with the same high score)
    const bestMatches = scores.filter(s => s.score === bestScore);

    if (bestMatches.length > 1) {
      // If scores are high but ambiguous, ask for clarification
      if (bestScore >= 0.9) {
        let clarification = "I found a few matching results. Did you mean:\n";
        clarification += bestMatches
          .map((m, i) => `- ${m.entry.question}`)
          .join('\n');
        return clarification;
      } else {
        // If scores are lower and ambiguous, just return the first one
        return bestMatches[0].entry.answer;
      }
    }

    // Single, confident match
    return bestMatches[0].entry.answer;
  }
}