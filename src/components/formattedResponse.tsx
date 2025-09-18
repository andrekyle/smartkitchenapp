import React from 'react';

// Helper function to process instruction text - ensures no emojis in instructions
const processInstructionText = (text: string): string => {
  if (typeof text !== 'string') return '';
  
  // Remove all emojis from instruction text
  // This regex matches both single emojis and emoji sequences with zero-width joiners
  return text.replace(/[\p{Emoji}\u200d]+/gu, '').trim();
};

/**
 * Formats a meal plan response with improved styling
 * This component takes raw text from the AI and formats it with better styling and visual organization
 */
export const formatMealPlan = (response: string): React.ReactNode => {
  // Check if response is valid
  if (!response || typeof response !== 'string') {
    return <p className="text-muted-foreground italic">Invalid meal plan</p>;
  }
  
  // Check if the response contains a meal plan
  if (!response.match(/\b(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/) || 
      !response.match(/\b(Breakfast|Lunch|Dinner):/)) {
    // If it's not a meal plan, return the original response
    return response;
  }

  // Clean up markdown elements before processing
  const cleanText = response
    .replace(/^[\s-*>]+/gm, '') // Remove leading dashes, asterisks, etc.
    .replace(/^#+\s+(.+)$/gm, '$1') // Remove heading markdown
    .replace(/\*\*([^*]+?)\*\*/g, '$1') // Remove bold markdown - non-greedy to catch nested
    .replace(/\*\*([^*]*?)\*\*/g, '$1') // Additional pass to catch any remaining bold markup
    .replace(/\*([^*]+?)\*/g, '$1') // Remove italic markdown - non-greedy to catch nested
    .replace(/`([^`]+)`/g, '$1'); // Remove code markdown

  // Process the response to extract days and meals
  const lines = cleanText.split('\n').filter(line => line.trim() !== '');
  const formattedResponse: React.ReactNode[] = [];
  
  let currentDay = "";
  let inDaySection = false;
  let hasTitle = false;
  
  // Check if the response already has a title
  if (lines[0] && lines[0].toLowerCase().includes("meal plan")) {
    hasTitle = true;
    formattedResponse.push(
      <h2 key="title" className="text-xl font-bold mb-4 text-primary">{lines[0]}</h2>
    );
  } else {
    // Add a default title if none exists
    formattedResponse.push(
      <h2 key="title" className="text-xl font-bold mb-4 text-primary">Weekly Meal Plan</h2>
    );
  }
  
  // Process each line
  lines.forEach((line, index) => {
    // Skip the title line if we already processed it
    if (index === 0 && hasTitle) return;
    
    // Check if this line is a day of the week
    if (line.match(/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)(\:|\b)/i)) {
      // Extract the day name
      const dayMatch = line.match(/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)/i);
      currentDay = dayMatch ? dayMatch[0] : "";
      inDaySection = true;
      
      // Add spacing between days for better visual separation
      if (formattedResponse.length > 1) {
        formattedResponse.push(<div key={`spacer-${index}`} className="my-3"></div>);
      }
      
      // Add the day as a heading
      formattedResponse.push(
        <h3 key={`day-${index}`} className="font-bold text-lg border-b border-primary/20 pb-1 mb-3 mt-4">
          {currentDay}
        </h3>
      );
      
      // If the day line also contains meal information, process it
      const colonIndex = line.indexOf(':');
      if (colonIndex > 0) {
        const mealContent = line.substring(colonIndex + 1).trim();
        if (mealContent) {
          // Try to determine meal type if possible
          const mealType = line.includes("Breakfast") ? "Breakfast" : 
                          line.includes("Lunch") ? "Lunch" : 
                          line.includes("Dinner") ? "Dinner" : "Meal";
          
          formattedResponse.push(
            <div key={`meal-day-${index}`} className="mb-3 pl-2">
              <span className="font-semibold text-primary/80">{mealType}: </span>
              <span>{mealContent}</span>
            </div>
          );
        }
      }
    } 
    // Check if this line is a meal
    else if (inDaySection && line.match(/^(Breakfast|Lunch|Dinner):/i)) {
      // Split at the first colon to handle cases where the meal content might contain colons
      const colonIndex = line.indexOf(':');
      if (colonIndex > 0) {
        const mealType = line.substring(0, colonIndex).trim();
        const mealContent = line.substring(colonIndex + 1).trim();
        
        formattedResponse.push(
          <div key={`meal-${index}`} className="mb-3 pl-2">
            <span className="font-semibold text-primary/80">{mealType}: </span>
            <span>{mealContent}</span>
          </div>
        );
      } else {
        // If no colon is found, just show the line as is
        formattedResponse.push(
          <p key={`text-${index}`} className="mb-2 pl-2">{line}</p>
        );
      }
    }
    // Any other lines (like the intro or conclusion)
    else {
      formattedResponse.push(
        <p key={`text-${index}`} className="my-2">{line}</p>
      );
    }
  });
  
  return <div className="meal-plan space-y-1">{formattedResponse}</div>;
};

/**
 * Formats recipe responses with improved styling and visual organization
 * 
 * @param response The response string containing a recipe
 * @returns Formatted recipe with clear sections and visual hierarchy
 */
export const formatRecipe = (response: string): React.ReactNode => {
  // Check if response is valid and contains recipe sections
  if (!response || typeof response !== 'string') {
    return response;
  }
  
  // Fix case where recipe keywords don't have colons (using word boundaries to prevent partial matches)
  let processedResponse = response;
  if (response.match(/\bINGREDIENTS\b/i) && !response.match(/\bINGREDIENTS\s*:/i)) {
    processedResponse = processedResponse.replace(/\bINGREDIENTS\b/g, "INGREDIENTS:");
  }
  if (response.match(/\bINSTRUCTIONS\b/i) && !response.match(/\bINSTRUCTIONS\s*:/i)) {
    processedResponse = processedResponse.replace(/\bINSTRUCTIONS\b/g, "INSTRUCTIONS:");
  }
  
  // If still no valid recipe sections after fixing, just return response
  if (!processedResponse.match(/\bINGREDIENTS\s*:/i) && !processedResponse.match(/\bINSTRUCTIONS\s*:/i)) {
    return response;
  }
  
  // Clean up markdown elements and special characters
  const cleanText = processedResponse
    .replace(/^[\s-*>]+/gm, '') // Remove leading dashes, asterisks, etc.
    .replace(/^#+\s+(.+)$/gm, '🍳 $1') // Replace headings with emoji
    .replace(/^\*\*([^*]+)\*\*$/gm, '$1') // Remove bold from standalone titles
    .replace(/\*\*([^:]+):\*\*/g, '$1:') // Remove bold from headers like "**Preparation:**" but keep the colon
    .replace(/\*\*([^*]+?)\*\*/g, '$1') // Remove regular bold markdown - non-greedy to catch nested bold
    .replace(/\*\*([^*]*?)\*\*/g, '$1') // Additional pass to catch any remaining bold markup
    .replace(/\*([^*]+?)\*/g, '$1'); // Remove italic markdown - non-greedy to catch nested italic

  // Special handling for recipe sections with emojis
  const processedText = cleanText
    // Trim trailing whitespace on each line
    .split('\n')
    .map(line => {
      // Additional pass to clean headers with bold formatting
      return line.trimEnd()
        .replace(/^\*\*([^*]+)\*\*$/g, '$1')          // Clean bold from standalone headers on a line
        .replace(/^\*\*([^:*]+):\*\*\s*/g, '$1: ')    // Clean bold from standalone headers with colon
        .replace(/\*\*([^:*]+):\*\*/g, '$1: ')        // Clean bold from headers with colon
        .replace(/\*\*([^*]+?)\*\*/g, '$1');          // Clean any remaining bold text
    })
    .join('\n');

  // Extract sections using regex patterns that include emoji variants and handle any remaining bold formatting
  const sectionsText = typeof processedText === 'string' ? processedText
    // Additional cleaning pass specifically targeting section headers with asterisks
    .replace(/^\*\*INGREDIENTS:\*\*/gmi, 'INGREDIENTS:')
    .replace(/^\*\*INSTRUCTIONS:\*\*/gmi, 'INSTRUCTIONS:')
    .replace(/^\*\*Cooking time:\*\*/gmi, 'Cooking time:')
    .replace(/^\*\*Servings:\*\*/gmi, 'Servings:')
    .replace(/^\*\*Tips:\*\*/gmi, 'Tips:') 
    : processedText;

  // Make sure we have a string before splitting
  const sectionsTextStr = typeof sectionsText === 'string' ? sectionsText : String(sectionsText);
  
  // More comprehensive section splitting pattern that accounts for various formats
  const sections = sectionsTextStr.split(/(\bINGREDIENTS:?|\bINSTRUCTIONS:?|\bCooking time:?|\bServings:?|\bTips:?|\bNotes:?)/i);
  
  // Special case handling: If there are no actual ingredients or instructions content
  // Extract the title from the response
  let recipeTitle = "";
  if (processedResponse) {
    const firstLine = processedResponse.split('\n')[0];
    if (firstLine && !firstLine.includes("INGREDIENTS") && !firstLine.includes("INSTRUCTIONS")) {
      recipeTitle = firstLine.trim();
    }
  }
  
  const formattedSections: React.ReactNode[] = [];
  let ingredientsRendered = false; // Track if INGREDIENTS section has been rendered

  // Process title if present (first section before INGREDIENTS)
  if (sections[0] && typeof sections[0] === 'string' && !sections[0].includes("INGREDIENTS:")) {
    const titleText = sections[0].trim();
    if (titleText) {
      formattedSections.push(
        <h2 key="title" className="text-xl font-bold mb-3 text-primary">
          {titleText}
        </h2>
      );
    }
  }

  // Helper function to get emoji for ingredient
const getIngredientEmoji = (ingredient: string): string => {
  // If ingredient is not a string or empty, return default
  if (!ingredient || typeof ingredient !== 'string') return "🥄";
  
  const lowerIngredient = ingredient.toLowerCase();
  
  // Extract the main ingredient name (ignore quantities and measurements)
  // This regex tries to remove quantity patterns like "1 cup of" or "2 tablespoons"
  const mainIngredient = lowerIngredient
    .replace(/^(\d+\/\d+|\d+(\.\d+)?)\s*(cup|tablespoon|tbsp|teaspoon|tsp|pound|lb|ounce|oz|gram|g|kg|ml|l)\s*(of)?\s*/i, '')
    .replace(/^(a |an |some |few )/i, '');
  
  // Vegetables
  if (/(lettuce|spinach|kale|arugula|greens)/i.test(mainIngredient)) return "🥬";
  if (/(tomato|tomatoes)/i.test(mainIngredient)) return "🍅";
  if (/(carrot|carrots)/i.test(mainIngredient)) return "🥕";
  if (/(potato|potatoes|sweet potato)/i.test(mainIngredient)) return "🥔";
  if (/(onion|onions|shallot)/i.test(mainIngredient)) return "🧅";
  if (/(garlic)/i.test(mainIngredient)) return "🧄";
  if (/(cucumber)/i.test(mainIngredient)) return "🥒";
  if (/(broccoli)/i.test(mainIngredient)) return "🥦";
  if (/(bell pepper|pepper|capsicum)/i.test(mainIngredient)) return "🫑";
  if (/(chili|chilli|hot pepper|jalapeno)/i.test(mainIngredient)) return "🌶️";
  if (/(corn|maize)/i.test(mainIngredient)) return "🌽";
  if (/(mushroom)/i.test(mainIngredient)) return "🍄";
  if (/(pumpkin|squash|butternut)/i.test(mainIngredient)) return "🎃";
  if (/(eggplant|aubergine)/i.test(mainIngredient)) return "🍆";
  
  // Fruits
  if (/(apple)/i.test(lowerIngredient)) return "🍎";
  if (/(banana)/i.test(lowerIngredient)) return "🍌";
  if (/(orange|mandarin)/i.test(lowerIngredient)) return "🍊";
  if (/(lemon)/i.test(lowerIngredient)) return "🍋";
  if (/(lime)/i.test(lowerIngredient)) return "🍋";
  if (/(strawberry|strawberries)/i.test(lowerIngredient)) return "🍓";
  if (/(blueberry|blueberries)/i.test(lowerIngredient)) return "🫐";
  if (/(grape|grapes)/i.test(lowerIngredient)) return "🍇";
  if (/(watermelon)/i.test(lowerIngredient)) return "🍉";
  if (/(peach)/i.test(lowerIngredient)) return "🍑";
  if (/(mango)/i.test(lowerIngredient)) return "🥭";
  if (/(pineapple)/i.test(lowerIngredient)) return "🍍";
  if (/(coconut)/i.test(lowerIngredient)) return "🥥";
  if (/(avocado)/i.test(lowerIngredient)) return "🥑";
  if (/(cherry|cherries)/i.test(lowerIngredient)) return "🍒";
  if (/(pear)/i.test(lowerIngredient)) return "🍐";
  if (/(kiwi)/i.test(lowerIngredient)) return "🥝";
  
  // Proteins
  if (/(chicken|poultry)/i.test(lowerIngredient)) return "🍗";
  if (/(beef|steak|meat)/i.test(lowerIngredient)) return "🥩";
  if (/(pork|ham|bacon)/i.test(lowerIngredient)) return "🥓";
  if (/(fish|salmon|tuna|tilapia)/i.test(lowerIngredient)) return "🐟";
  if (/(shrimp|prawn)/i.test(lowerIngredient)) return "🦐";
  if (/(crab)/i.test(lowerIngredient)) return "🦀";
  if (/(lobster)/i.test(lowerIngredient)) return "🦞";
  if (/(egg|eggs)/i.test(lowerIngredient)) return "🥚";
  if (/(turkey)/i.test(lowerIngredient)) return "🦃";
  if (/(tofu|soy|tempeh)/i.test(lowerIngredient)) return "🧆";
  
  // Dairy
  if (/(milk)/i.test(lowerIngredient)) return "🥛";
  if (/(cheese)/i.test(lowerIngredient)) return "🧀";
  if (/(yogurt|yoghurt)/i.test(lowerIngredient)) return "🥣";
  if (/(butter|margarine)/i.test(lowerIngredient)) return "🧈";
  if (/(cream|sour cream)/i.test(lowerIngredient)) return "🍶";
  
  // Grains/Carbs
  if (/(rice)/i.test(lowerIngredient)) return "🍚";
  if (/(bread|toast|bun)/i.test(lowerIngredient)) return "🍞";
  if (/(pasta|spaghetti|noodle|ramen)/i.test(lowerIngredient)) return "🍝";
  if (/(flour|wheat)/i.test(lowerIngredient)) return "🌾";
  if (/(oats|cereal|granola)/i.test(lowerIngredient)) return "🥣";
  
  // Nuts/Seeds
  if (/(peanut|groundnut)/i.test(lowerIngredient)) return "🥜";
  if (/(nut|almond|walnut|pecan|cashew)/i.test(lowerIngredient)) return "🌰";
  if (/(seed|sunflower|pumpkin seed|chia)/i.test(lowerIngredient)) return "🌱";
  
  // Spices/Condiments
  if (/(salt)/i.test(lowerIngredient)) return "🧂";
  if (/(pepper|black pepper)/i.test(lowerIngredient)) return "🌶️";
  if (/(olive oil|vegetable oil|cooking oil)/i.test(lowerIngredient)) return "🫒";
  if (/(sauce)/i.test(lowerIngredient)) return "🥫";
  if (/(honey)/i.test(lowerIngredient)) return "🍯";
  if (/(sugar)/i.test(lowerIngredient)) return "🧂";
  if (/(herb|spice|seasoning)/i.test(lowerIngredient)) return "🌿";
  if (/(vanilla)/i.test(lowerIngredient)) return "🌱";
  
  // Beverages
  if (/(water)/i.test(lowerIngredient)) return "💧";
  if (/(wine)/i.test(lowerIngredient)) return "🍷";
  if (/(beer)/i.test(lowerIngredient)) return "🍺";
  if (/(coffee)/i.test(lowerIngredient)) return "☕";
  if (/(tea)/i.test(lowerIngredient)) return "🫖";
  if (/(juice)/i.test(lowerIngredient)) return "🧃";
  
  // Desserts & Sweets
  if (/(chocolate)/i.test(lowerIngredient)) return "🍫";
  if (/(cookie|biscuit)/i.test(lowerIngredient)) return "🍪";
  if (/(cake|cupcake)/i.test(lowerIngredient)) return "🍰";
  if (/(ice cream)/i.test(lowerIngredient)) return "🍦";
  if (/(candy|sweet)/i.test(lowerIngredient)) return "🍬";
  
  // Default for other ingredients
  return "🥄";
};

// Process other sections
  sections.forEach((section, index) => {
    // Ensure section is a string before processing
    if (typeof section !== 'string') return;
    
    const sectionTrimmed = section.trim();
    if (!sectionTrimmed) return;
    
    if (sectionTrimmed.match(/^(?:🛒 )?INGREDIENTS:/i)) {
      if (ingredientsRendered) return; // Skip duplicate INGREDIENTS section
      ingredientsRendered = true;
      const headerMatch = sectionTrimmed.match(/^(?:🛒 )?INGREDIENTS:(.*?)$/is);
      const content = headerMatch ? headerMatch[1].trim() : sectionTrimmed.replace(/^(?:🛒 )?INGREDIENTS:/i, '').trim();
      const contentStr = typeof content === 'string' ? content : String(content);
      
      // Handle case where the content is missing - extract from the recipe text
      let ingredientLines: string[] = [];
      if (!contentStr || contentStr.trim() === '') {
        // Try to extract ingredients from the original text by finding what's between INGREDIENTS and INSTRUCTIONS
        const fullText = processedResponse || response;
        
        // Try to match with various patterns to be more flexible in extraction
        const ingredientsMatch = fullText.match(/INGREDIENTS:?\s*([\s\S]*?)(?:INSTRUCTIONS:?|Cooking time:?|Servings:?|Tips:?|$)/i) || 
                               fullText.match(/INGREDIENTS:?\s*([\s\S]*?)$/i);
                               
        if (ingredientsMatch && ingredientsMatch[1]) {
          // Process each line, removing formatting markers
          ingredientLines = ingredientsMatch[1]
            .split('\n')
            .filter(line => typeof line === 'string' && line.trim()) // Remove empty lines
            .map(line => {
              // Clean up line format and any Markdown formatting
              return line
                .replace(/^\s*-\s+/, '')  // Remove leading dash with space
                .replace(/^\s*\*\s+/, '')  // Remove leading asterisk with space
                .replace(/^\s*\d+\.\s+/, '')  // Remove leading numbers with periods
                .replace(/\*\*([^*]+?)\*\*/g, '$1')  // Remove bold formatting
                .replace(/\*\*([^*]*?)\*\*/g, '$1')  // Additional pass for nested bold
                .replace(/\*([^*]+?)\*/g, '$1')  // Remove italic formatting
                .trim();
            });
        }
        
        // If we still don't have ingredients, add a placeholder
        if (ingredientLines.length === 0) {
          ingredientLines = ["Add your ingredients here"];
        }
      } else {
        // Normal processing if content exists
        ingredientLines = contentStr
          .split('\n')
          .filter(line => typeof line === 'string' && line.trim())
          .map(line => {
            // Clean up line format and any remaining bold formatting in ingredients
            return line
              .replace(/^\s*-\s+/, '')  // Remove leading dash with space
              .replace(/^\s*\*\s+/, '')  // Remove leading asterisk with space
              .replace(/^\s*\d+\.\s+/, '')  // Remove leading numbers with periods
              .replace(/\*\*([^*]+?)\*\*/g, '$1')  // Remove bold - non-greedy
              .replace(/\*\*([^*]*?)\*\*/g, '$1')  // Additional pass
              .replace(/\*([^*]+?)\*/g, '$1')  // Remove italic formatting
              .trim();
          });
      }
      
      formattedSections.push(
        <div key={`ingredients-${index}`} className="mb-5 mt-4">
          <div className="flex items-center gap-2 mb-3 border-b pb-2">
            <span className="text-lg">🛒</span>
            <h3 className="font-medium text-base">INGREDIENTS</h3>
          </div>
          <div className="space-y-1 pl-2">
            {ingredientLines.filter(line => !!line).map((ingredient, i) => {
              // Ensure ingredient is a string
              const ingredientStr = typeof ingredient === 'string' ? ingredient : String(ingredient);
              
              // Skip empty lines
              if (!ingredientStr.trim()) return null;
              
              // Convert plain bullet markers to proper HTML list items and remove any quantity formats
              let cleanIngredient = ingredientStr.trim()
                .replace(/^[•\*\-]\s*/, '')  // Remove bullet markers
                .replace(/^\d+[\.\)]\s+/, '') // Remove numbered list format
                .replace(/^[\p{Emoji}\u200d]+\s*/u, ''); // Remove existing emojis at the start
              
              // Skip lines that are just section headers
              if (cleanIngredient.match(/^(INGREDIENTS:|INSTRUCTIONS:|Cooking time:|Servings:|Tips:|Notes:)/i)) {
                return null;
              }
              
              // Get the appropriate emoji for this ingredient
              const ingredientEmoji = getIngredientEmoji(cleanIngredient);
              
              return (
                <div 
                  key={`ingredient-${i}`} 
                  className="mb-1 text-sm flex items-center hover:bg-muted/10 rounded-lg p-1"
                >
                  <span className="mr-2">{ingredientEmoji}</span>
                  <span>{cleanIngredient}</span>
                </div>
              );
            })}
          </div>
        </div>
      );
    } 
    else if (sectionTrimmed.match(/^(?:📝 )?INSTRUCTIONS:/i)) {
      const headerMatch = sectionTrimmed.match(/^(?:📝 )?INSTRUCTIONS:(.*?)$/is);
      const content = headerMatch ? headerMatch[1].trim() : sectionTrimmed.replace(/^(?:📝 )?INSTRUCTIONS:/i, '').trim();
      const contentStr = typeof content === 'string' ? content : String(content);
      
      // Handle case where the content is missing - extract from the recipe text
      let instructionLines: string[] = [];
      if (!contentStr || contentStr.trim() === '') {
        // Try to extract instructions from the original text by finding what's after INSTRUCTIONS
        const fullText = processedResponse || response;
        
        // Try multiple patterns to increase chances of finding instructions
        const instructionsMatch = fullText.match(/INSTRUCTIONS:?\s*([\s\S]*?)(?:Cooking time:?|Servings:?|Tips:?|Notes:?|$)/i) || 
                                fullText.match(/INSTRUCTIONS:?\s*([\s\S]*?)$/i);
                                
        if (instructionsMatch && instructionsMatch[1]) {
          instructionLines = instructionsMatch[1]
            .split('\n')
            .filter(line => typeof line === 'string' && line.trim())
            .map(line => {
              // Always process instruction text to remove emojis
              return processInstructionText(line)
                .replace(/^\s*-\s+/, '')  // Remove leading dash with space
                .replace(/^\s*\*\s+/, '')  // Remove leading asterisk with space
                .replace(/\*\*([^*]+?)\*\*/g, '$1')  // Remove bold - non-greedy
                .replace(/\*\*([^*]*?)\*\*/g, '$1')  // Additional pass
                .replace(/\*([^*]+?)\*/g, '$1')  // Remove italic formatting
                .trim();
            });
        }
        
        // If we still don't have instructions, add a placeholder
        if (instructionLines.length === 0) {
          instructionLines = ["Follow these steps to prepare your dish"];
        }
      } else {
        // Normal processing if content exists
        instructionLines = contentStr
          .split('\n')
          .filter(line => typeof line === 'string' && line.trim())
          .map(line => {
            // Process each instruction to remove emojis and clean formatting
            return processInstructionText(line)
              .replace(/^\s*-\s+/, '')  // Remove leading dash with space
              .replace(/^\s*\*\s+/, '')  // Remove leading asterisk with space
              .replace(/\*\*([^*]+?)\*\*/g, '$1')  // Remove bold - non-greedy
              .replace(/\*\*([^*]*?)\*\*/g, '$1')  // Additional pass
              .replace(/\*([^*]+?)\*/g, '$1')  // Remove italic formatting
              .trim();
          });
      }
      
      formattedSections.push(
        <div key={`instructions-${index}`} className="mb-5 mt-4">
          <div className="flex items-center gap-2 mb-3 border-b pb-2">
            <span className="text-lg">📝</span>
            <h3 className="font-medium text-base">INSTRUCTIONS</h3>
          </div>
          <div className="space-y-2 pl-2">
            {instructionLines.filter(line => !!line).map((instruction, i) => {
              // First ensure we're working with a string
              const instructionStr = typeof instruction === 'string' ? instruction : String(instruction);
              
              // Skip empty lines
              if (!instructionStr.trim()) return null;
              
              // Skip lines that are just section headers
              if (instructionStr.match(/^(INGREDIENTS:|INSTRUCTIONS:|Cooking time:|Servings:|Tips:|Notes:)/i)) {
                return null;
              }
              
              // Always process the instruction to remove emojis
              const processedInstruction = processInstructionText(instructionStr);
              
              // Check if it's a numbered instruction
              const numberedMatch = processedInstruction.match(/^\s*(\d+\.)\s+(.+)$/);
              if (numberedMatch) {
                let stepContent = numberedMatch[2];
                stepContent = stepContent
                  .replace(/^\*\*([^:*]+):\*\*\s*/, '$1: ')
                  .replace(/^\*\*([^:*]+):\*\*/g, '$1: ')
                  .replace(/\*\*([^*]+?)\*\*/g, '$1')
                  .replace(/\*\*([^*]*?)\*\*/g, '$1')
                  .replace(/\*([^*]+?)\*/g, '$1')
                  .trim();
                  
                return (
                  <div 
                    key={`instruction-${i}`} 
                    className="flex items-start mb-2 hover:bg-muted/10 transition-colors p-1"
                  >
                    <span className="mr-2 text-sm font-medium text-primary/80">
                      {i + 1}.
                    </span>
                    <span className="text-sm">
                      {stepContent}
                    </span>
                  </div>
                );
              } else {
                // Handle bullet points
                const bulletMatch = processedInstruction.match(/^\s*[•\-*]\s+(.+)$/);
                if (bulletMatch) {
                  const cleanedInstruction = bulletMatch[1]
                    .replace(/^\*\*([^:]+):\*\*/, '$1:') 
                    .replace(/\*\*([^*]+?)\*\*/g, '$1')  
                    .replace(/\*\*([^*]*?)\*\*/g, '$1')  
                    .replace(/\*([^*]+?)\*/g, '$1')
                    .trim();
                    
                  return (
                    <div 
                      key={`instruction-${i}`} 
                      className="flex items-start mb-2 hover:bg-muted/10 transition-colors p-1"
                    >
                      <span className="mr-2 text-sm font-medium text-primary/80">•</span>
                      <span className="text-sm">{cleanedInstruction}</span>
                    </div>
                  );
                } else {
                  const cleanedInstruction = processedInstruction
                    .replace(/^\*\*([^:]+):\*\*/, '$1:') 
                    .replace(/\*\*([^*]+?)\*\*/g, '$1')  
                    .replace(/\*\*([^*]*?)\*\*/g, '$1')  
                    .replace(/\*([^*]+?)\*/g, '$1')
                    .trim();
                    
                  return (
                    <div 
                      key={`instruction-${i}`} 
                      className="flex items-start mb-2 hover:bg-muted/10 transition-colors p-1"
                    >
                      <span className="mr-2 text-sm font-medium text-primary/80">
                        {(i + 1) + '.'}
                      </span>
                      <span className="text-sm">{cleanedInstruction}</span>
                    </div>
                  );
                }
              }
            })}
          </div>
        </div>
      );
    }
    else if (sectionTrimmed.match(/^(?:⏲️ )?Cooking time:/i)) {
      formattedSections.push(
        <div key={`cooking-time-${index}`} className="mb-3 mt-3">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-xl">⏱️</span>
            <span className="font-medium">
              {sectionTrimmed.replace(/^(?:⏲️ )?Cooking time:/i, 'Cooking time:').trim()}
            </span>
          </div>
        </div>
      );
    }
    else if (sectionTrimmed.match(/^(?:👥 )?Servings:/i)) {
      formattedSections.push(
        <div key={`servings-${index}`} className="mb-3 mt-2">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-xl">👥</span>
            <span className="font-medium">
              {sectionTrimmed.replace(/^(?:👥 )?Servings:/i, 'Servings:').trim()}
            </span>
          </div>
        </div>
      );
    }
    else if (sectionTrimmed.match(/^(?:💡 )?Tips:/i)) {
      formattedSections.push(
        <div key={`tips-${index}`} className="mb-3 mt-2 p-2 bg-primary/5 rounded-md">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-xl">💡</span>
            <span className="font-medium">
              {sectionTrimmed.replace(/^(?:💡 )?Tips:/i, 'Tips:').trim()}
            </span>
          </div>
        </div>
      );
    }
  });
  
  return <div className="recipe-content space-y-2">{formattedSections}</div>;
};

/**
 * Main formatter function that determines the type of response and routes to the appropriate formatter
 * 
 * @param response The raw text response from the AI
 * @returns Properly formatted React elements based on content type
 */
export const formatResponse = (response: any): React.ReactNode => {
  try {
    if (!response || typeof response !== 'string') {
      console.warn('formatResponse received non-string input:', response);
      return <p className="text-muted-foreground italic">Invalid response</p>;
    }
    
    // Check if the response is empty or just whitespace
    if (response.trim() === '') {
      return <p className="text-muted-foreground italic">No content</p>;
    }
  
    // Clean markdown bold from recipe titles and headers before proceeding
    let cleanedResponse = response
      // First pass - clean common header patterns with bold formatting
      .replace(/\*\*INGREDIENTS:\*\*/gi, 'INGREDIENTS:')
      .replace(/\*\*INSTRUCTIONS:\*\*/gi, 'INSTRUCTIONS:')
      .replace(/\*\*Cooking time:\*\*/gi, 'Cooking time:')
      .replace(/\*\*Servings:\*\*/gi, 'Servings:')
      .replace(/\*\*Tips:\*\*/gi, 'Tips:')
      .replace(/\*\*Notes:\*\*/gi, 'Notes:')
      .replace(/\*\*Preparation:\*\*/gi, 'Preparation:')
      .replace(/\*\*Steps:\*\*/gi, 'Steps:')
      // Now clean other bold patterns
      .replace(/^\*\*([^*]+)\*\*$/gm, '$1')             // Clean bold from standalone titles 
      .replace(/^\*\*([^:*]+):\*\*$/gm, '$1:')          // Clean bold from standalone headers with colon
      .replace(/^\*\*([^:*]+):\*\*/gm, '$1:')           // Clean bold from headers with colon (not at end of line)
      .replace(/\*\*([^:*]+):\*\*/g, '$1:')             // Clean bold from headers with colon anywhere else
      .replace(/\*\*([^*]+?)\*\*/g, '$1')               // Remove all remaining bold formatting - non-greedy to catch nested
      .replace(/\*\*([^*]*?)\*\*/g, '$1');              // Additional pass to catch any remaining bold markup
      
    // Process text line by line for more thorough cleaning
    cleanedResponse = cleanedResponse
      .split('\n')
      .map(line => {
        // Clean any header-like content on each line
        return line
          .replace(/^\s*\*\*([^*]+)\*\*\s*$/g, '$1')      // Bold text alone on a line
          .replace(/\*\*([^*]+?)\*\*/g, '$1')             // Any remaining bold text
          .replace(/\*\*([^*]*?)\*\*/g, '$1');            // Catch-all bold cleaner
      })
      .join('\n');
    // Determine the type of response and use the appropriate formatter
    if (cleanedResponse.includes("INGREDIENTS:") || cleanedResponse.includes("INSTRUCTIONS:") ||
        cleanedResponse.includes("🛒 INGREDIENTS:") ||
        cleanedResponse.includes("INGREDIENTS") || cleanedResponse.includes("INSTRUCTIONS") ||
        cleanedResponse.includes("🛒 INGREDIENTS")) {
      return formatRecipe(cleanedResponse);
    } 
    else if ((response.match(/\b(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/i) && 
             response.match(/\b(Breakfast|Lunch|Dinner):/i)) ||
             response.toLowerCase().includes("weekly meal plan") ||
             response.toLowerCase().includes("meal plan for the week")) {
      return formatMealPlan(response);
    }
    
    // For general responses, add paragraph formatting with better handling of line breaks
    const paragraphs = response.split(/\n{2,}/); // Split on double line breaks
    
    return (
      <div className="general-response">
        {paragraphs.map((paragraph, paragraphIndex) => {
        // Handle empty paragraphs
        if (!paragraph.trim()) {
          return <div key={`empty-${paragraphIndex}`} className="my-2"></div>;
        }
        
        // Check if this paragraph starts with "Smart Kitchen Assistant" heading
        if (paragraph.trim().startsWith("Smart Kitchen Assistant") && paragraphIndex === 0) {
          // Split the paragraph to separate the heading from the rest
          const headingMatch = paragraph.match(/^(Smart Kitchen Assistant)(.*)$/s);
          if (headingMatch) {
            return (
              <div key={`heading-para-${paragraphIndex}`} className="mb-3">
                <h3 className="text-xs font-medium mb-2 text-primary/80">{headingMatch[1]}</h3>
                <p className="text-sm">{headingMatch[2].trim()}</p>
              </div>
            );
          }
        }
        
        // Handle paragraphs with single line breaks (lists, etc.)
        const lines = paragraph.split('\n');
        if (lines.length > 1) {
          return (
            <div key={`para-group-${paragraphIndex}`} className="mb-3">
              {lines.map((line, lineIndex) => {
                // Check if this line is the "Smart Kitchen Assistant" heading
                if (line.trim() === "Smart Kitchen Assistant" && paragraphIndex === 0 && lineIndex === 0) {
                  return <h3 key={`heading-line-${lineIndex}`} className="text-xs font-medium mb-2 text-primary/80">{line}</h3>;
                }
                
                // Check for list items
                const listItemMatch = line.match(/^\s*(\d+\.|\-|\•|\*)\s+(.+)$/);
                if (listItemMatch) {
                  const [, marker, content] = listItemMatch;
                  const isNumbered = marker && /\d+\./.test(marker);
                  
                  // Clean markdown formatting from content
                  const cleanedContent = content
                    .replace(/^[•\*\-]\s*/, '')
                    .replace(/\*\*([^*]+?)\*\*/g, '$1')  // Remove bold - non-greedy pattern
                    .replace(/\*\*([^*]*?)\*\*/g, '$1')  // Additional pass for any remaining bold
                    .replace(/\*([^*]+?)\*/g, '$1');     // Remove italic - non-greedy pattern

                  return (
                    <div 
                      key={`list-item-${lineIndex}`} 
                      className="flex items-start mb-1 ml-1"
                    >
                      {isNumbered ? (
                        <span className="mr-2 text-sm text-muted-foreground">{marker}</span>
                      ) : (
                        <span className="mr-2 text-primary text-sm">•</span>
                      )}
                      <span className="text-sm">{cleanedContent}</span>
                    </div>
                  );
                } else if (line.trim()) {
                  // Regular line
                  return <p key={`line-${lineIndex}`} className="mb-1 text-sm">{line}</p>;
                } else {
                  // Empty line
                  return <div key={`spacer-${lineIndex}`} className="h-2"></div>;
                }
              })}
            </div>
          );
        } else {
          // Simple paragraph
          return <p key={`para-${paragraphIndex}`} className="mb-3 text-sm">{paragraph}</p>;
        }
      })}
    </div>
  );
  } catch (error) {
    console.error("Error formatting response:", error);
    return (
      <div className="error-response p-2 border border-red-300 rounded-md">
        <p className="text-red-500">Error formatting content. Please try again.</p>
        <p className="text-xs text-muted-foreground mt-1">Raw content is preserved below:</p>
        <pre className="mt-2 p-2 bg-muted/20 rounded text-xs overflow-auto max-h-[200px] whitespace-pre-wrap">
          {typeof response === 'string' ? response : 'Invalid content'}
        </pre>
      </div>
    );
  }
}
