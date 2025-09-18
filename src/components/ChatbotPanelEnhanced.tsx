import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Avatar } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  ChatCircleDots, PaperPlaneRight, AndroidLogo, SpinnerBall, 
  Carrot, Fish, Copy, CloudArrowDown, TrashSimple, Clock, BowlFood, Lightbulb
} from '@/components/ui/phosphor-icons';
import { InventoryItem, MealPlan } from '@/lib/types';
import { toast } from 'sonner';
// Import our API helper function
import { callLocalApi } from '@/lib/api-helpers';

// Debug information for environment variables
console.log('Environment variables debug info:');
console.log('Import meta env available:', Boolean(import.meta.env));
console.log('VITE_PORT:', (import.meta as any).env?.VITE_PORT);

// OpenAI API key (stored securely via Vite env)
const API_KEY = (import.meta as any).env?.VITE_OPENAI_API_KEY as string | undefined;
const hasOpenAIKey = Boolean(API_KEY);

// Always use the local Azure Functions API by default, with OpenAI as fallback if available
const USE_LOCAL_API = true;

// Restored interfaces lost during previous edit
interface ChatMessage {
  id: string;
  role: 'system' | 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatbotPanelProps {
  inventory: InventoryItem[];
  mealPlans: MealPlan[];
}

// Food icon mapping using emojis organized by categories
const FOOD_ICONS: Record<string, React.ReactNode> = {
  // Bakery - 🥖
  bread: "🥖",
  roll: "🥖",
  bun: "🥖",
  bagel: "🥯",
  croissant: "🥐",
  pastry: "🥐",
  donut: "🍩",
  cake: "🍰",
  cookie: "🍪",
  cookies: "🍪",
  biscuit: "🍪",
  biscuits: "🍪",
  sandwich: "🥪",

  // Dairy Products - 🥛
  dairy: "🥛",
  milk: "🥛",
  cheese: "🧀",
  yogurt: "🥛",
  yoghurt: "🥛",
  butter: "🧈",
  cream: "🥛",
  
  // Dry Goods - 🌾
  grain: "🌾",
  grains: "🌾",
  rice: "🍚",
  pasta: "🍝",
  noodle: "🍜",
  noodles: "🍜",
  cereal: "🥣",
  oats: "🥣",
  flour: "🌾",
  wheat: "🌾",
  maize: "🌽",
  corn: "🌽",
  
  // Eggs - 🥚
  egg: "🥚",
  eggs: "🥚",
  
  // Fish Products - 🐟
  fish: "🐟",
  salmon: "🐟",
  tuna: "🐟",
  seafood: "🦐",
  shrimp: "🦐",
  prawn: "🦐",
  shellfish: "🦪",
  oyster: "🦪",
  
  // Fresh & Frozen Vegetables, Fruit - 🥬
  vegetable: "🥬",
  vegetables: "🥬",
  fruit: "🍎",
  fruits: "🍎",
  salad: "🥗",
  carrot: "🥕",
  potato: "🥔",
  tomato: "🍅",
  onion: "🧅",
  garlic: "🧄",
  peppers: "🫑",
  chili: "🌶️",
  lettuce: "🥬",
  cabbage: "🥬",
  broccoli: "🥦",
  cucumber: "🥒",
  celery: "🥬",
  mushroom: "🍄",
  avocado: "🥑",
  olive: "🫒",
  lemon: "🍋",
  orange: "🍊",
  apple: "🍎",
  banana: "🍌",
  berry: "🫐",
  berries: "🫐",
  grape: "🍇",
  strawberry: "🍓",
  watermelon: "🍉",
  mango: "🥭",
  pineapple: "🍍",
  coconut: "🥥",
  peach: "🍑",
  
  // Meat And Sausages - 🥩
  meat: "🥩",
  beef: "🥩",
  pork: "🥩",
  lamb: "🥩",
  mutton: "🥩",
  sausage: "🌭",
  bacon: "🥓",
  ham: "🍖",
  steak: "🥩",
  burger: "🍔",
  protein: "🥩",
  proteins: "🥩",
  
  // Packaging And Cleaning - 🧽
  cleaning: "🧽",
  package: "📦",
  packaging: "📦",
  
  // Poultry Products - 🐔
  chicken: "🍗",
  turkey: "🦃",
  poultry: "🐔",
  duck: "🦆",
  
  // Snacks - 🍿
  snack: "🍿",
  snacks: "🍿",
  popcorn: "🍿",
  chips: "🍟",
  crisps: "🍟",
  pretzel: "🥨",
  chocolate: "🍫",
  candy: "🍬",
  pizza: "🍕",
  
  // Spices - 🌶️
  spice: "🌶️",
  spices: "🌶️",
  herb: "🌿",
  herbs: "🌿",
  salt: "🧂",
  pepper_spice: "🔥", // Changed to flame emoji as requested
  seasoning: "🫚",
  
  // Beverages - 🥤
  beverage: "🥤",
  drink: "🥤",
  water: "💧",
  juice: "🧃",
  coffee: "☕",
  tea: "🍵",
  wine: "🍷",
  beer: "🍺",
  
  // Prepared Foods & Other
  meal: "🍲",
  dish: "🍲",
  soup: "🍲",
  stew: "🍲",
  breakfast: "🍳",
  lunch: "🥪",
  dinner: "🍽️",
  dessert: "🧁",
  sauce: "🫙",
  oil: "🫙",
  vinegar: "🫙",
  honey: "🍯",
  sugar: "🧂"
};

// Import the formatResponse function from the dedicated component
import { formatResponse } from '@/components/formattedResponse';

// Component to render clickable suggestions
const SuggestionsMessage = ({ content, onSuggestionClick }: { content: string, onSuggestionClick: (text: string) => void }) => {
  // Parse the content to extract suggestions
  const titleMatch = content.match(/^(.*?)(?=\n-|\n$)/);
  const title = titleMatch ? titleMatch[0] : '';
  
  // Extract suggestions (lines that start with "- ")
  const suggestions = content
    .split('\n')
    .filter(line => line.trim().startsWith('-'))
    .map(line => line.replace(/^-\s*/, '').trim());

  return (
    <div className="space-y-3">
      {title && <p className="mb-2">{title}</p>}
      <div className="flex flex-wrap gap-2">
        {suggestions.map((suggestion, idx) => (
          <Button 
            key={`suggestion-${idx}`}
            variant="outline" 
            size="sm" 
            className="text-sm transition-all hover:bg-primary/10"
            onClick={() => onSuggestionClick(suggestion)}
          >
            {suggestion}
          </Button>
        ))}
      </div>
    </div>
  );
};

// Use the formatResponse component from formattedResponse.tsx
const ProcessMessage = ({ content }: { content: string }) => {
  return formatResponse(content);
};

export function ChatbotPanel({ inventory, mealPlans }: ChatbotPanelProps) {
  // Log API availability on component mount
  const [apiStatus, setApiStatus] = useState<'checking' | 'available' | 'unavailable'>('checking');
  
  useEffect(() => { 
    if (!hasOpenAIKey) { 
      console.log('Using Azure Functions API only (no OpenAI API key provided)'); 
    } else {
      console.log('Using Azure Functions API with OpenAI fallback');
    }
    
    // Check if the API is available
    const checkApiStatus = async () => {
      try {
        const response = await fetch('/api/message');
        if (response.ok) {
          setApiStatus('available');
          console.log('Azure Functions API is available');
        } else {
          setApiStatus('unavailable');
          console.warn('Azure Functions API returned an error:', await response.text());
        }
      } catch (error) {
        setApiStatus('unavailable');
        console.warn('Azure Functions API is not available:', error);
      }
    };
    
    checkApiStatus();
  }, []);
  const containerRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Hello! I\'m your Afrika Tikkun Kitchen Assistant. Ask me anything about your inventory, meal planning, or recipe suggestions. I can help with stock analytics, menu creation, and more!\n\nThis assistant is powered by Azure Functions serverless backend, so you can use it without needing an OpenAI API key.',
      timestamp: new Date()
    },
    {
      id: 'suggestions',
      role: 'assistant',
      content: 'Here are some things you can ask me:\n- What ingredients are low in stock?\n- Suggest a meal using chicken and vegetables\n- How can I reduce food waste?\n- Create a weekly meal plan with our current inventory',
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [exampleQuestions, setExampleQuestions] = useState<string[]>([]);
  const [questionRotationTimer, setQuestionRotationTimer] = useState<NodeJS.Timeout | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom of chat whenever messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle clearing the chat
  const handleClearChat = () => {
    // Keep the welcome and suggestions messages
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: 'Hello! I\'m your Afrika Tikkun Kitchen Assistant. Ask me anything about your inventory, meal planning, or recipe suggestions. I can help with stock analytics, menu creation, and more!\n\nThis assistant is powered by Azure Functions serverless backend, so you can use it without needing an OpenAI API key.',
        timestamp: new Date()
      },
      {
        id: 'suggestions',
        role: 'assistant',
        content: 'Here are some things you can ask me:\n- What ingredients are low in stock?\n- Suggest a meal using chicken and vegetables\n- How can I reduce food waste?\n- Create a weekly meal plan with our current inventory',
        timestamp: new Date()
      }
    ]);
    // Regenerate example questions when clearing chat
    setExampleQuestions(generateExampleQuestions());
    // Restart the question rotation timer
    if (questionRotationTimer) {
      clearInterval(questionRotationTimer);
    }
    const timer = setInterval(() => {
      const questionElements = document.querySelectorAll('.example-question-btn');
      questionElements.forEach((el) => {
        (el as HTMLElement).style.opacity = '0';
      });
      setTimeout(() => {
        setExampleQuestions(generateExampleQuestions());
      }, 500);
    }, 8000);
    setQuestionRotationTimer(timer);
    toast.success("Chat cleared successfully!");
  };

  // Handle copying the chat to clipboard
  const handleCopyChat = () => {
    // Format the chat for copying
    const chatText = messages
      .map((msg) => {
        const role = msg.role === 'assistant' ? 'Smart Kitchen Assistant' : 'You';
        const time = msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        return `${role} (${time}):\n${msg.content}\n`;
      })
      .join('\n');
    
    // Copy to clipboard
    navigator.clipboard.writeText(chatText)
      .then(() => toast.success("Chat copied to clipboard!"))
      .catch(() => toast.error("Failed to copy chat to clipboard"));
  };

  // Handle saving the chat as a text file
  const handleSaveChat = () => {
    // Format the chat for saving
    const chatText = `Smart Kitchen Chat - ${new Date().toLocaleDateString()}\n\n` + 
      messages
        .map((msg) => {
          const role = msg.role === 'assistant' ? 'Smart Kitchen Assistant' : 'You';
          const time = msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
          const date = msg.timestamp.toLocaleDateString();
          return `${role} (${date}, ${time}):\n${msg.content}\n`;
        })
        .join('\n');
    
    // Create a blob and download link
    const blob = new Blob([chatText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `afrika-tikkun-chat-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    
    // Clean up
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("Chat saved successfully!");
    }, 100);
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;
    
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: inputMessage,
      timestamp: new Date()
    };
    
    // Stop question rotation when sending a message
    if (questionRotationTimer) {
      clearInterval(questionRotationTimer);
      setQuestionRotationTimer(null);
    }
    
    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);
    
    try {
      let assistantReply = "";
      
      // First try to use our local API (Azure Functions)
      try {
        // Always try the local API first, fall back to OpenAI if needed
        assistantReply = await callLocalApi(inputMessage, inventory);
        
        // If we get here, API is available
        if (apiStatus !== 'available') {
          setApiStatus('available');
        }
      } catch (apiError) {
        console.warn("Local API error, falling back to OpenAI:", apiError);
        
        // Mark API as unavailable
        setApiStatus('unavailable');
        
        // Only attempt OpenAI if we have an API key
        if (!hasOpenAIKey) {
          throw new Error("No API key available and Azure Functions API failed");
        }
        
        // Fall back to OpenAI API if local API fails
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${API_KEY}`
          },
          body: JSON.stringify({
            model: 'gpt-4o',
            messages: [
              { 
                role: 'system', 
                content: `You are an assistant for Afrika Tikkun Kitchen, a food service operation that manages inventory and meal planning.
                Current inventory:
                ${JSON.stringify(inventory, null, 2)}
                
                Existing meal plans:
                ${JSON.stringify(mealPlans, null, 2)}`
              },
              ...messages
                .filter(msg => msg.id !== 'welcome' && msg.id !== 'suggestions')
                .map(msg => ({ role: msg.role, content: msg.content })),
              { role: 'user', content: inputMessage }
            ],
            temperature: 0.7,
            max_tokens: 500
          })
        });
        
        if (!response.ok) {
          throw new Error(`OpenAI API error: ${response.status}`);
        }
        
        const data = await response.json();
        assistantReply = data.choices[0].message.content;
      }
      
      // Add the assistant's reply to messages
      let messageContent = assistantReply;
      
      // If we're using the OpenAI fallback because Azure Functions API is unavailable, add a note
      if (apiStatus === 'unavailable' && hasOpenAIKey) {
        messageContent = "Note: Using OpenAI API as Azure Functions API is unavailable.\n\n" + assistantReply;
      }
      
      setMessages(prev => [...prev, {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: messageContent,
        timestamp: new Date()
      }]);
    } catch (error) {
      console.error('Chat API error:', error);
      toast.error('Failed to get a response. Please try again later.');
      
      // Provide a more helpful error message
      const errorMessage = !hasOpenAIKey ? 
        'Sorry, I encountered an error connecting to the Azure Functions API. Please check if the API is deployed properly.' : 
        'Sorry, I encountered an error processing your request. Both Azure Functions and OpenAI APIs failed to respond.';
        
      setMessages(prev => [...prev, {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: errorMessage,
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Generate example questions based on inventory
  const generateExampleQuestions = () => {
    const questions = [
      "What items are low in stock?",
      "Can you suggest a meal with chicken, rice and vegetables?",
      "How can I optimize our meal costs?",
      "What are our most expensive inventory items?",
      "Can you suggest recipes that use carrots and potatoes?",
      "Show me a list of all food icons" // Special test command
    ];
    
    // Return 3 random questions
    return questions
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);
  };

  // Initialize example questions and set up rotation timer with a slow interval
  useEffect(() => {
    // Set initial questions
    setExampleQuestions(generateExampleQuestions());
    
    // Set up a rotation timer that changes questions every 8 seconds
    const timer = setInterval(() => {
      // Apply a fade-out effect before changing questions
      const questionElements = document.querySelectorAll('.example-question-btn');
      questionElements.forEach((el) => {
        (el as HTMLElement).style.opacity = '0';
      });
      
      // Wait for fade-out animation to complete before changing questions
      setTimeout(() => {
        setExampleQuestions(generateExampleQuestions());
      }, 500); // 500ms for fade-out
    }, 8000); // 8 seconds rotation - much slower than the default render cycle
    
    setQuestionRotationTimer(timer);
    
    // Clean up the timer when component unmounts
    return () => {
      if (timer) {
        clearInterval(timer);
      }
    };
  }, [inventory]); // Only re-initialize when inventory changes

  return (
    <div 
      className="flex flex-col chat-auto-height mt-2 mb-4" 
      ref={containerRef}
    >
      <Card className="flex-1 flex flex-col shadow-none border">
        <CardHeader className="p-2 pb-0.5 mb-0.5 card-header">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <AndroidLogo className="h-4 w-4 text-primary" />
              <CardTitle className="text-base">Smart Kitchen Assistant</CardTitle>
            </div>
            <div className="flex items-center gap-0.5">
              <Button variant="ghost" size="icon" title="Clear chat" onClick={handleClearChat} className="h-7 w-7">
                <TrashSimple className="h-3.5 w-3.5" />
              </Button>
              <Button variant="ghost" size="icon" title="Copy chat" onClick={handleCopyChat} className="h-7 w-7">
                <Copy className="h-3.5 w-3.5" />
              </Button>
              <Button variant="ghost" size="icon" title="Save chat" onClick={handleSaveChat} className="h-7 w-7">
                <CloudArrowDown className="h-3.5 w-3.5" />
              </Button>
              {apiStatus === 'checking' && (
                <Badge variant="outline" className="text-xs flex items-center">
                  <SpinnerBall className="h-3 w-3 animate-spin mr-1" />
                  Checking API
                </Badge>
              )}
              {apiStatus === 'available' && (
                <Badge variant="outline" className="text-xs flex items-center">
                  <span className="text-green-500 mr-1">●</span>
                  {hasOpenAIKey ? 'Azure + OpenAI' : 'Azure API'}
                </Badge>
              )}
              {apiStatus === 'unavailable' && (
                <Badge variant={hasOpenAIKey ? "outline" : "destructive"} className="text-xs flex items-center">
                  {hasOpenAIKey ? (
                    <>
                      <span className="text-amber-500 mr-1">●</span>
                      OpenAI Fallback
                    </>
                  ) : (
                    <>
                      <span className="text-red-500 mr-1">●</span>
                      API Unavailable
                    </>
                  )}
                </Badge>
              )}
            </div>
          </div>
          <CardDescription className="text-xs py-0.5 flex items-center">
            {apiStatus === 'checking' && (
              <>
                <SpinnerBall className="h-3 w-3 animate-spin mr-1" />
                Checking API status...
              </>
            )}
            {apiStatus === 'available' && (
              <>
                <span className="text-green-500 mr-1">●</span>
                {hasOpenAIKey ? 
                  "Ask me about inventory, meal planning, recipes, or analytics" : 
                  "Ask me about inventory, meal planning, recipes, or analytics"
                }
              </>
            )}
            {apiStatus === 'unavailable' && (
              <>
                <span className="text-amber-500 mr-1">●</span>
                API temporarily unavailable - deploying or initializing
              </>
            )}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="flex-1 flex flex-col p-2 pt-0 overflow-visible">
          <ScrollArea className="flex-1 pr-1 overflow-visible">
            <div className="space-y-1 pb-1 message-container" style={{ minHeight: "100%", width: "100%" }}>
              {messages.reduce((groups: { role: string, messages: ChatMessage[], lastTimestamp: Date }[], message, index, array) => {
                if (groups.length > 0 && groups[groups.length - 1].role === message.role) {
                  const lastGroup = groups[groups.length - 1];
                  const timeDiff = message.timestamp.getTime() - lastGroup.lastTimestamp.getTime();
                  
                  if (timeDiff < 2 * 60 * 1000) {
                    lastGroup.messages.push(message);
                    lastGroup.lastTimestamp = message.timestamp;
                    return groups;
                  }
                }
                
                groups.push({
                  role: message.role,
                  messages: [message],
                  lastTimestamp: message.timestamp
                });
                
                return groups;
              }, []).map((group, groupIndex) => (
                <div 
                  key={`group-${groupIndex}`}
                  className={`flex ${group.role === 'user' ? 'justify-end' : 'justify-start'} mb-3`}
                >
                  <div className={`
                    flex gap-2 ${group.role === 'user' 
                      ? 'flex-row-reverse max-w-[90%]' 
                      : 'flex-row max-w-[95%]'
                    }
                  `}>
                    <Avatar className="self-start mt-1">
                      <div className={`
                        w-7 h-7 rounded-full flex items-center justify-center
                        ${group.role === 'user' 
                          ? 'bg-primary text-primary-foreground' 
                          : 'bg-muted text-foreground'
                        }
                      `}>
                        {group.role === 'user' ? (
                          <span className="text-xs font-bold">You</span>
                        ) : (
                          <AndroidLogo className="h-4 w-4" />
                        )}
                      </div>
                    </Avatar>
                    
                    <div className="flex flex-col gap-0.5">
                      <div className="text-xs font-semibold ml-1 mb-0.5">
                        {group.role === 'user' ? 'You' : 'Smart Kitchen Assistant'}
                      </div>
                      
                      {group.messages.map((message, msgIndex) => (                          <div 
                          key={message.id}
                          className={`
                            rounded-lg p-2 ${group.role === 'user' ? 'pl-3 pr-3' : 'pl-3 pr-3'}
                            ${group.role === 'user' 
                              ? 'bg-primary text-primary-foreground' 
                              : message.content.includes('INGREDIENTS:') || message.content.includes('INSTRUCTIONS:')
                                ? 'bg-card text-card-foreground border-gray-100 dark:border-gray-700/40 dark:bg-gray-900/20' 
                                : 'bg-muted text-foreground'
                            }
                            ${msgIndex === 0 
                              ? group.role === 'user' ? 'rounded-br-sm' : 'rounded-bl-sm' 
                              : msgIndex === group.messages.length - 1 
                                ? group.role === 'user' ? 'rounded-tr-sm' : 'rounded-tl-sm' 
                                : group.role === 'user' ? 'rounded-r-sm' : 'rounded-l-sm'
                            }
                            width-full overflow-visible
                          `}
                        >
                          <div className="text-sm w-full">
                            {group.role === 'assistant' ? (
                              <div className={`${message.content.includes('INGREDIENTS:') || message.content.includes('INSTRUCTIONS:') ? 'recipe-content pr-1' : ''} w-full`}>
                                {message.id === 'suggestions' 
                                  ? <SuggestionsMessage content={message.content} onSuggestionClick={(text) => setInputMessage(text)} />
                                  : <ProcessMessage content={message.content} />
                                }
                              </div>
                            ) : (
                              <p className="text-sm whitespace-pre-wrap leading-normal">{message.content}</p>
                            )}
                          </div>
                        </div>
                      ))}
                      
                      <p className={`text-[10px] opacity-60 mt-0.5 ${group.role === 'user' ? 'text-right mr-1' : 'text-left ml-1'}`}>
                        {group.lastTimestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start mb-3">
                  <div className="flex gap-2">
                    <Avatar className="self-start mt-1">
                      <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center">
                        <AndroidLogo className="h-4 w-4" />
                      </div>
                    </Avatar>
                    <div className="flex flex-col gap-0.5">
                      <div className="text-xs font-semibold ml-1 mb-0.5">
                        Smart Kitchen Assistant
                      </div>
                      <div className="bg-muted rounded-lg p-2 pl-3 pr-3 flex items-center">
                        <SpinnerBall className="h-3 w-3 animate-spin mr-2" />
                        <p className="text-xs">Thinking...</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>
          
          {messages.length <= 2 && !isLoading && (
            <div className="mb-1 mt-0.5">
              <p className="text-xs font-medium mb-1">Try asking:</p>
              <div className="flex flex-wrap gap-1 transition-all duration-500 ease-in-out">
                {exampleQuestions.map((question, idx) => (
                  <Button 
                    key={`${idx}-${question}`} 
                    variant="outline" 
                    size="sm" 
                    className="example-question-btn text-xs py-0 px-1 h-auto min-h-0 transition-opacity duration-500 ease-in-out animate-fadeIn"
                    onClick={() => {
                      setInputMessage(question);
                      if (questionRotationTimer) {
                        clearInterval(questionRotationTimer);
                        setQuestionRotationTimer(null);
                      }
                    }}
                  >
                    {question}
                  </Button>
                ))}
              </div>
            </div>
          )}
          
          <Separator className="mt-2 mb-2" />
          
          <div className="flex gap-2 pb-1 pt-2 sticky bottom-0 bg-card z-20 shadow-sm rounded-md chat-input-area">
            <Input
              placeholder={'Ask about inventory, meal planning, recipes...'}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              className="flex-1 shadow-sm h-9 border text-sm"
            />
            <Button
              type="submit"
              size="icon"
              className="h-9 w-9 shadow-sm"
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || isLoading}
            >
              {isLoading ? (
                <SpinnerBall className="h-4 w-4 animate-spin" />
              ) : (
                <PaperPlaneRight className="h-4 w-4" />
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
