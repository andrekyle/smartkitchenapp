import React from 'react';

/**
 * Find the most appropriate emoji for an ingredient based on its description
 */
function getIngredientEmoji(ingredientText: string): string {
  // Always start with a default emoji
  let emoji = "🍲";
  
  if (!ingredientText || ingredientText.trim() === '') {
    return emoji;
  }
  
  // Convert to lowercase for matching
  const ingredientLower = ingredientText.toLowerCase();
  
  // Match for common ingredient types
  if (ingredientLower.includes('chicken')) {
    emoji = "🍗"; // Chicken
  } else if (ingredientLower.includes('beef') || ingredientLower.includes('meat')) {
    emoji = "🥩"; // Beef/Meat
  } else if (ingredientLower.includes('oil')) {
    emoji = "🫙"; // Oil
  } else if (ingredientLower.includes('onion')) {
    emoji = "🧅"; // Onion
  } else if (ingredientLower.includes('garlic')) {
    emoji = "🧄"; // Garlic
  } else if (ingredientLower.includes('tomato')) {
    emoji = "🍅"; // Tomato
  } else if (ingredientLower.includes('salt')) {
    emoji = "🧂"; // Salt
  } else if (ingredientLower.includes('pepper') || ingredientLower.includes('spice')) {
    emoji = "🌶️"; // Pepper/Spice
  } else if (ingredientLower.includes('herb')) {
    emoji = "🌿"; // Herb
  } else if (ingredientLower.includes('water')) {
    emoji = "💧"; // Water
  } else if (ingredientLower.includes('milk') || ingredientLower.includes('cream')) {
    emoji = "🥛"; // Milk/Cream
  } else if (ingredientLower.includes('egg')) {
    emoji = "🥚"; // Egg
  } else if (ingredientLower.includes('cheese')) {
    emoji = "🧀"; // Cheese
  } else if (ingredientLower.includes('rice')) {
    emoji = "🍚"; // Rice
  } else if (ingredientLower.includes('pasta')) {
    emoji = "🍝"; // Pasta
  } else if (ingredientLower.includes('potato')) {
    emoji = "🥔"; // Potato
  } else if (ingredientLower.includes('carrot')) {
    emoji = "🥕"; // Carrot
  } else if (ingredientLower.includes('vegetable')) {
    emoji = "🥬"; // Vegetable
  } else if (ingredientLower.includes('fruit')) {
    emoji = "🍎"; // Fruit
  } else if (ingredientLower.match(/tablespoons?|tbsp/i)) {
    emoji = "🥄"; // Tablespoon
  } else if (ingredientLower.match(/teaspoons?|tsp/i)) {
    emoji = "🥄"; // Teaspoon
  }
  
  return emoji;
}

// Helper function to process instruction text - removes emojis from instructions
const processInstructionText = (text: string): string => {
  return text.replace(/[\p{Emoji}]/gu, '').trim();
};

/**
 * Formats a meal plan response with improved styling
 * This component takes raw text from the AI and formats it with better styling and visual organization
 */
export const formatMealPlan = (response: string): React.ReactNode => {
  // Check if the response contains a meal plan
  if (!response.match(/\b(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Day \d+)\b/i) || 
      !response.match(/\b(Breakfast|Lunch|Dinner):/i)) {
    // If it's not a meal plan, return the original response
    return response;
  }

  // Clean up markdown elements before processing
  const cleanText = response
    .replace(/^[\s-*>#]+/gm, '') // Remove leading dashes, asterisks, hashes etc.
    .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold markdown
    .replace(/\*(.*?)\*/g, '$1') // Remove italic markdown
    .replace(/`([^`]+)`/g, '$1') // Remove code markdown
    .replace(/(\bInstructions:|\bSteps:|\bDirections:|\bMethod:)([^:]*)(.+?)(?=\n\n|\n\w|$)/gi, 
      (match, header, separator, content) => {
        // Remove emojis only from instruction content, not from headers
        return `${header}${separator}${processInstructionText(content)}`;
      }); // Remove emojis only from instruction sections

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
      <h2 key="title" className="text-sm mb-4 text-primary">{lines[0]}</h2>
    );
  } else {
    // Add a default title if none exists
    formattedResponse.push(
      <h2 key="title" className="text-sm mb-4 text-primary">Weekly Meal Plan</h2>
    );
  }
  
  // Process each line
  lines.forEach((line, index) => {
    // Skip the title line if we already processed it
    if (index === 0 && hasTitle) return;
    
    // Check if this line is a day of the week
    if (line.match(/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Day \d+)(\:|\b)/i)) {
      // Extract the day name
      const dayMatch = line.match(/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Day \d+)/i);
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
        const mealContent = line.substring(colonIndex + 1).trim().replace(/^[\s-*>#]+/, '');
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
        const mealContent = line.substring(colonIndex + 1).trim().replace(/^[\s-*>#]+/, '');
        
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
      // Clean up the line from any markdown
      const cleanedLine = line.replace(/^[\s-*>#]+/, '').replace(/\*\*(.*?)\*\*/g, '$1').replace(/\*(.*?)\*/g, '$1');
      formattedResponse.push(
        <p key={`text-${index}`} className="my-2">{cleanedLine}</p>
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
  // Check if the response contains recipe sections
  if (!response.includes("INGREDIENTS:") && !response.includes("INSTRUCTIONS:")) {
    return response;
  }
  
  // Clean up markdown elements and special characters
  const cleanText = response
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
        .replace(/^\*\*([^:*]+):\*\*\s*/, '$1: ')     // Clean bold from standalone headers with colon
        .replace(/^\*\*([^:*]+):\*\*/g, '$1: ')       // Clean bold from standalone headers with colon
        .replace(/\*\*([^:*]+):\*\*/g, '$1:')         // Clean bold from headers with colon
        .replace(/\*\*([^*]+?)\*\*/g, '$1');          // Clean any remaining bold text
    })
    .join('\n')
    // Replace recipe headers with styled headers and ensure consistent spacing
    .replace(/🛒\s*INGREDIENTS:?/gi, 'INGREDIENTS:')
    .replace(/📝\s*INSTRUCTIONS:?/gi, '📝 INSTRUCTIONS:')
    .replace(/(\bInstructions:|\bSteps:|\bDirections:|\bMethod:|\bPreparation:)/gi, '📝 INSTRUCTIONS:') // Standardize all instruction headers
    .replace(/⏲️\s*Cooking time:?/gi, '⏲️ Cooking time:')
    .replace(/👥\s*Servings:?/gi, '👥 Servings:')
    .replace(/💡\s*Tips:?/gi, '💡 Tips:');

  // Extract sections using regex patterns that include emoji variants and handle any remaining bold formatting
  const sectionsText = processedText
    // Additional cleaning pass specifically targeting section headers with asterisks
    .replace(/^\*\*INGREDIENTS:\*\*/gmi, '🛒 INGREDIENTS:')
    .replace(/^\*\*INSTRUCTIONS:\*\*/gmi, '📝 INSTRUCTIONS:')
    .replace(/^\*\*Cooking time:\*\*/gmi, '⏲️ Cooking time:')
    .replace(/^\*\*Servings:\*\*/gmi, '👥 Servings:')
    .replace(/^\*\*Tips:\*\*/gmi, '💡 Tips:');
    
  const sections = sectionsText.split(/(?=(?:🛒 |📝 )?INGREDIENTS:|(?:📝 )?INSTRUCTIONS:|(?:⏲️ )?Cooking time:|(?:👥 )?Servings:|(?:💡 )?Tips:)/i);
  const formattedSections: React.ReactNode[] = [];
  
  // Process title if present (first section before INGREDIENTS)
  if (sections[0] && !sections[0].match(/INGREDIENTS:|INSTRUCTIONS:/i)) {
    const titleText = sections[0].trim();
    if (titleText) {
      formattedSections.push(
        <h2 key="title" className="text-sm mb-3 text-primary">
          {titleText}
        </h2>
      );
    }
  }
  
  // Process other sections
  sections.forEach((section, index) => {
    const sectionTrimmed = section.trim();
    if (!sectionTrimmed) return;
    
    if (sectionTrimmed.match(/^(?:🛒 )?INGREDIENTS:/i)) {
      // Extract content after the header
      const headerMatch = sectionTrimmed.match(/^(?:🛒 )?INGREDIENTS:(.*?)$/is);
      const content = headerMatch ? headerMatch[1].trim() : sectionTrimmed.replace(/^(?:🛒 )?INGREDIENTS:/i, '').trim();
      const ingredientLines = content
        .split('\n')
        .filter(line => line.trim())
        .map(line => {
          // Clean any remaining bold formatting in ingredients
          return line
            .replace(/\*\*([^*]+?)\*\*/g, '$1')  // Remove bold - non-greedy
            .replace(/\*\*([^*]*?)\*\*/g, '$1');  // Additional pass
        });
      
      formattedSections.push(
        <div key={`ingredients-${index}`} className="mb-5 mt-4">
          <div className="flex items-center gap-2 mb-3 border-b pb-2">
            <span className="text-lg">🛒</span>
            <h3 className="font-medium text-base">INGREDIENTS</h3>
          </div>
          <div className="space-y-1 pl-2">
            {ingredientLines.map((ingredient, i) => {
              // Check if the ingredient line already has an emoji
              const hasEmoji = /^[\p{Emoji}]/u.test(ingredient);
              
              // Convert plain bullet markers to proper HTML list items
              const cleanIngredient = ingredient.trim().replace(/^[•\*\-]\s*/, '');
              
              // Get the appropriate emoji for this ingredient
              const emoji = getIngredientEmoji(cleanIngredient);
              
              return (
                <div 
                  key={`ingredient-${i}`} 
                  className="mb-1 text-sm flex items-center hover:bg-muted/10 rounded-lg p-1"
                >
                  <span className="mr-2">{emoji}</span>
                  <span>{cleanIngredient}</span>
                </div>
              );
            })}
          </div>
        </div>
      );
    } 
    else if (sectionTrimmed.match(/^(?:📝 )?INSTRUCTIONS:/i)) {
      // Extract content after the header
      const headerMatch = sectionTrimmed.match(/^(?:📝 )?INSTRUCTIONS:(.*?)$/is);
      const content = headerMatch ? headerMatch[1].trim() : sectionTrimmed.replace(/^(?:📝 )?INSTRUCTIONS:/i, '').trim();
      const instructionLines = content
        .split('\n')
        .filter(line => line.trim())
        .map(line => {
          // Clean any remaining bold formatting in instructions and remove emojis
          return processInstructionText(line
            .replace(/\*\*([^*]+?)\*\*/g, '$1')  // Remove bold - non-greedy
            .replace(/\*\*([^*]*?)\*\*/g, '$1')  // Additional pass
          );
        });
      
      formattedSections.push(
        <div key={`instructions-${index}`} className="mb-5 mt-4">
          <div className="flex items-center gap-2 mb-3 border-b pb-2">
            <span className="text-lg">📝</span>
            <h3 className="font-medium text-base">INSTRUCTIONS</h3>
          </div>
          <div className="space-y-2 pl-2">
            {instructionLines.map((instruction, i) => {
              // Check if this is a numbered instruction
              const numberedMatch = instruction.match(/^\s*(\d+\.)\s+(.+)$/);
              if (numberedMatch) {
                // Extract the step content and clean it more thoroughly
                let stepContent = numberedMatch[2];
                
                // Special handling for bold step headers like "2. **Make the Sauce:**"
                stepContent = processInstructionText(stepContent
                  // First handle the "Step Name:" pattern with asterisks
                  .replace(/^\*\*([^:*]+):\*\*\s*/, '$1: ')
                  .replace(/^\*\*([^:*]+):\*\*/g, '$1: ')
                  // Handle general bold text (not just at the beginning)
                  .replace(/\*\*([^*]+?)\*\*/g, '$1')
                  .replace(/\*\*([^*]*?)\*\*/g, '$1')
                  // Handle italic text
                  .replace(/\*([^*]+?)\*/g, '$1')
                  // Handle any trailing/leading whitespace
                  .trim()
                );
                // Remove a stray leading full stop after the step number (e.g., "1. . Text" -> "1. Text")
                stepContent = stepContent.replace(/^\.\s*/, '');
                  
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
                // Clean markdown formatting from non-numbered instructions
                let cleanedInstruction = processInstructionText(instruction.trim()
                  .replace(/^\*\*([^:]+):\*\*/, '$1:') // Remove bold from headers like "**Preparation:**"
                  .replace(/\*\*([^*]+?)\*\*/g, '$1')  // Remove other bold formatting - non-greedy
                  .replace(/\*\*([^*]*?)\*\*/g, '$1')  // Additional pass for any remaining bold markup
                  .replace(/\*([^*]+?)\*/g, '$1')      // Remove italic formatting - non-greedy
                );
                // Remove a stray leading full stop after the generated step number
                cleanedInstruction = cleanedInstruction.replace(/^\.\s*/, '');
                    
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
export const formatResponse = (response: string): React.ReactNode => {
  if (!response || typeof response !== 'string') {
    return null;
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
      cleanedResponse.includes("🛒 INGREDIENTS:")) {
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
};
