class DataFilterEngine {
  constructor(fieldRules) {
    this.fieldRules = fieldRules;
  }

  applyFieldRules(query, resource) {
    const conditions = [];
    const readableFields = new Set();
    const writableFields = new Set();

    this.fieldRules.forEach(rule => {
      if (rule.resource === resource) {
        if (rule.canRead) {
          readableFields.add(rule.fieldName);
          if (rule.condition) {
            conditions.push(rule.condition);
          }
        }
        if (rule.canWrite) {
          writableFields.add(rule.fieldName);
        }
      }
    });

    // If no specific field rules, return unmodified query
    if (conditions.length === 0) {
      return {
        query,
        readableFields: Array.from(readableFields),
        writableFields: Array.from(writableFields)
      };
    }

    // Combine conditions with OR
    const whereClause = conditions.length > 0
      ? { [Op.or]: conditions.map(condition => {
          try {
            return JSON.parse(condition);
          } catch (e) {
            return {};
          }
        })}
      : {};

    return {
      query: {
        ...query,
        where: {
          ...query.where,
          ...whereClause
        }
      },
      readableFields: Array.from(readableFields),
      writableFields: Array.from(writableFields)
    };
  }

  filterFields(data, readableFields) {
    if (Array.isArray(data)) {
      return data.map(item => this.filterFields(item, readableFields));
    }

    if (readableFields.length === 0) {
      return data;
    }

    const filteredData = {};
    readableFields.forEach(field => {
      if (data.hasOwnProperty(field)) {
        filteredData[field] = data[field];
      }
    });

    return filteredData;
  }
}

module.exports = DataFilterEngine;