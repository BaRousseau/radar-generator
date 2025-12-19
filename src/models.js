/**
 * Represents a skill with a name and level
 */
export class Skill {
  constructor(name, level) {
    this.name = name;
    this.level = level; // 0.0 to 100.0
  }
}

/**
 * Represents a person with skills
 */
export class Person {
  constructor(name, color, photo, skills) {
    this.name = name;
    this.color = color;
    this.photo = photo;
    this.skills = skills; // Array of Skill objects
  }
}

/**
 * Represents the complete data structure
 */
export class Data {
  constructor(persons) {
    this.persons = persons; // Array of Person objects
  }

  /**
   * Parse JSON data into a Data object
   * @param {string} jsonString - The JSON string to parse
   * @returns {Data} The parsed Data object
   */
  static fromJSON(jsonString) {
    const obj = JSON.parse(jsonString);
    const persons = obj.persons.map(p =>
      new Person(
        p.name,
        p.color,
        p.photo,
        p.skills.map(s => new Skill(s.name, s.level))
      )
    );
    return new Data(persons);
  }
}
