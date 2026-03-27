export const frameworkSchema = {
  type: "object",
  properties: {
    weeks: {
      type: "array",
      items: {
        type: "object",
        properties: {
          weekNumber: { type: "integer" },
          startDate: { type: "string" },
          endDate: { type: "string" },
          liturgicalSeason: { type: "string" },
          monthlyTheme: { type: "string" },
          suggestedTheme: { type: "string" },
        },
        required: ["weekNumber", "startDate", "endDate", "liturgicalSeason", "monthlyTheme", "suggestedTheme"],
      },
    },
  },
  required: ["weeks"],
};

const sermonItemSchema = {
  type: "object",
  properties: {
    date: { type: "string" },
    title: { type: "string" },
    bibleReference: { type: "string" },
    bibleBook: { type: "string" },
    bibleChapter: { type: "integer" },
    bibleVerseStart: { type: "integer" },
    bibleVerseEnd: { type: "integer" },
    keyMessage: { type: "string" },
    liturgicalSeason: { type: "string" },
    seriesName: { type: "string" },
  },
  required: [
    "date", "title", "bibleReference", "bibleBook",
    "bibleChapter", "bibleVerseStart", "bibleVerseEnd",
    "keyMessage", "liturgicalSeason",
  ],
};

export const weeklySermonSchema = {
  type: "object",
  properties: {
    sermons: {
      type: "array",
      items: sermonItemSchema,
    },
  },
  required: ["sermons"],
};

export const dawnSermonSchema = {
  type: "object",
  properties: {
    sermons: {
      type: "array",
      items: sermonItemSchema,
    },
  },
  required: ["sermons"],
};
