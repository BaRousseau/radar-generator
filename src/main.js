import { Data } from './models.js';
import { RadarChart } from './chart_generator.js';
import { join } from "https://deno.land/std@0.224.0/path/mod.ts";
import { ensureDir } from "https://deno.land/std@0.224.0/fs/mod.ts";

/**
 * Main entry point for the radar generator
 */
async function main() {
  const args = Deno.args;

  if (args.length < 1) {
    console.error(`Usage: deno task start <input_json_file> [output_directory]`);
    console.error(`Example: deno task start examples/team.json`);
    Deno.exit(1);
  }

  const inputFile = args[0];
  const outputDir = args.length >= 2 ? args[1] : 'output';

  try {
    // Create output directory if it doesn't exist
    await ensureDir(outputDir);

    // Read and parse JSON file
    const jsonContent = await Deno.readTextFile(inputFile);
    const data = Data.fromJSON(jsonContent);

    console.log(`Generating radar charts for ${data.persons.length} person(s)...`);

    // Generate SVG for each person
    const chart = new RadarChart(800, 900);

    for (const person of data.persons) {
      const svgContent = chart.generateChart(person);
      const outputFile = join(outputDir, `${person.name.toLowerCase()}.svg`);

      try {
        await Deno.writeTextFile(outputFile, svgContent);
        console.log(`  ✓ Generated: ${outputFile}`);
      } catch (error) {
        console.error(`  ✗ Error writing ${outputFile}: ${error.message}`);
      }
    }

    console.log(`\nDone! All SVG files have been generated in '${outputDir}'`);
  } catch (error) {
    if (error.name === 'NotFound') {
      console.error(`Error: Input file '${inputFile}' not found`);
    } else if (error instanceof SyntaxError) {
      console.error(`Error parsing JSON: ${error.message}`);
    } else {
      console.error(`Error: ${error.message}`);
    }
    Deno.exit(1);
  }
}

// Run main function
if (import.meta.main) {
  main();
}
