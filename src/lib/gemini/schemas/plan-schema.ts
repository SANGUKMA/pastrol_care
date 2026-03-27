export const visionSchema = {
  type: "object",
  properties: {
    candidates: {
      type: "array",
      items: {
        type: "object",
        properties: {
          vision: { type: "string" },
          themeVerse: { type: "string" },
          themeVerseRef: { type: "string" },
          goals: { type: "array", items: { type: "string" } },
          description: { type: "string" },
        },
        required: ["vision", "themeVerse", "themeVerseRef", "goals", "description"],
      },
    },
  },
  required: ["candidates"],
};

export const diagnosisSchema = {
  type: "object",
  properties: {
    highlights: { type: "array", items: { type: "string" } },
    weaknesses: { type: "array", items: { type: "string" } },
    lessons: { type: "array", items: { type: "string" } },
    improvements: { type: "array", items: { type: "string" } },
    summary: { type: "string" },
  },
  required: ["highlights", "weaknesses", "lessons", "improvements", "summary"],
};

export const quarterlyThemeSchema = {
  type: "object",
  properties: {
    quarterlyThemes: {
      type: "array",
      items: {
        type: "object",
        properties: {
          quarter: { type: "integer" },
          theme: { type: "string" },
          description: { type: "string" },
          keyVerse: { type: "string" },
          keyVerseRef: { type: "string" },
        },
        required: ["quarter", "theme", "description", "keyVerse", "keyVerseRef"],
      },
    },
    monthlyPlans: {
      type: "array",
      items: {
        type: "object",
        properties: {
          month: { type: "integer" },
          theme: { type: "string" },
          keyVerse: { type: "string" },
          keyVerseRef: { type: "string" },
          direction: { type: "string" },
          focus: { type: "array", items: { type: "string" } },
        },
        required: ["month", "theme", "keyVerse", "keyVerseRef", "direction", "focus"],
      },
    },
  },
  required: ["quarterlyThemes", "monthlyPlans"],
};

export const kpiSchema = {
  type: "object",
  properties: {
    departmentPlans: {
      type: "array",
      items: {
        type: "object",
        properties: {
          departmentName: { type: "string" },
          goals: {
            type: "array",
            items: {
              type: "object",
              properties: {
                description: { type: "string" },
                specific: { type: "string" },
                measurable: { type: "string" },
                achievable: { type: "string" },
                relevant: { type: "string" },
                timeBound: { type: "string" },
              },
              required: ["description", "specific", "measurable", "achievable", "relevant", "timeBound"],
            },
          },
          kpis: {
            type: "array",
            items: {
              type: "object",
              properties: {
                name: { type: "string" },
                baseline: { type: "string" },
                target: { type: "string" },
                measureCycle: { type: "string" },
              },
              required: ["name", "baseline", "target", "measureCycle"],
            },
          },
        },
        required: ["departmentName", "goals", "kpis"],
      },
    },
  },
  required: ["departmentPlans"],
};

export const verseMappingSchema = {
  type: "object",
  properties: {
    mappings: {
      type: "array",
      items: {
        type: "object",
        properties: {
          targetId: { type: "string" },
          targetType: { type: "string" },
          targetName: { type: "string" },
          verse: { type: "string" },
          verseRef: { type: "string" },
          connection: { type: "string" },
        },
        required: ["targetId", "targetType", "targetName", "verse", "verseRef", "connection"],
      },
    },
  },
  required: ["mappings"],
};

export const eventsSchema = {
  type: "object",
  properties: {
    events: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          category: { type: "string" },
          date: { type: "string" },
          endDate: { type: "string" },
          department: { type: "string" },
          description: { type: "string" },
          budget: { type: "integer" },
        },
        required: ["name", "category", "date", "department", "description"],
      },
    },
  },
  required: ["events"],
};

export const budgetSchema = {
  type: "object",
  properties: {
    budgetItems: {
      type: "array",
      items: {
        type: "object",
        properties: {
          department: { type: "string" },
          category: { type: "string" },
          item: { type: "string" },
          unitPrice: { type: "integer" },
          quantity: { type: "integer" },
          total: { type: "integer" },
          priority: { type: "string" },
          rationale: { type: "string" },
        },
        required: ["department", "category", "item", "unitPrice", "quantity", "total", "priority", "rationale"],
      },
    },
    staffItems: {
      type: "array",
      items: {
        type: "object",
        properties: {
          department: { type: "string" },
          role: { type: "string" },
          person: { type: "string" },
          authority: { type: "string" },
        },
        required: ["department", "role", "person", "authority"],
      },
    },
  },
  required: ["budgetItems", "staffItems"],
};
