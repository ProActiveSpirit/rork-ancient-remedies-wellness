import { TestScenario } from './testingService';

export const testScenarios: TestScenario[] = [
  // Homepage/Feed Testing Scenarios
  {
    scenarioId: 'homepage_content_discovery',
    name: 'Homepage Content Discovery Flow',
    description: 'Test user ability to discover and navigate content from homepage',
    status: 'pending',
    steps: [
      {
        stepId: 'step_1',
        description: 'Open app and verify homepage loads',
        action: 'Launch app',
        expectedResult: 'Homepage loads with content feed within 3 seconds',
        status: 'pending'
      },
      {
        stepId: 'step_2',
        description: 'Scroll through content sections',
        action: 'Scroll through articles, products, news',
        expectedResult: 'Content loads smoothly with images and text',
        status: 'pending'
      },
      {
        stepId: 'step_3',
        description: 'Tap on article',
        action: 'Tap any article card',
        expectedResult: 'Navigate to full article view',
        status: 'pending'
      },
      {
        stepId: 'step_4',
        description: 'Return to homepage',
        action: 'Navigate back to homepage',
        expectedResult: 'Homepage preserves scroll position',
        status: 'pending'
      },
      {
        stepId: 'step_5',
        description: 'Test cross-tab navigation',
        action: 'Tap product spotlight',
        expectedResult: 'Navigate to Store product page',
        status: 'pending'
      }
    ],
    expectedResults: [
      'Content loads within 3 seconds',
      'Images display properly',
      'Navigation preserves scroll position',
      'Cross-tab links work correctly'
    ]
  },

  {
    scenarioId: 'homepage_subscription_awareness',
    name: 'Homepage Subscription Awareness',
    description: 'Test subscription upgrade prompts for free users',
    status: 'pending',
    steps: [
      {
        stepId: 'step_1',
        description: 'Login as free user',
        action: 'Login with free account',
        expectedResult: 'Premium banner visible on homepage',
        status: 'pending'
      },
      {
        stepId: 'step_2',
        description: 'Identify premium content',
        action: 'Look for premium content indicators',
        expectedResult: 'Premium content clearly marked with crown icons',
        status: 'pending'
      },
      {
        stepId: 'step_3',
        description: 'Tap premium content',
        action: 'Tap premium content item',
        expectedResult: 'Upgrade prompt appears',
        status: 'pending'
      },
      {
        stepId: 'step_4',
        description: 'Navigate to subscription',
        action: 'Tap upgrade prompt',
        expectedResult: 'Navigate to subscription page',
        status: 'pending'
      }
    ],
    expectedResults: [
      'Premium content clearly marked',
      'Upgrade prompts appear consistently',
      'Subscription page loads correctly',
      'Free content remains accessible'
    ]
  },

  // RemedAI Testing Scenarios
  {
    scenarioId: 'remedai_basic_interaction',
    name: 'RemedAI Basic AI Interaction',
    description: 'Test basic AI query and response functionality',
    status: 'pending',
    steps: [
      {
        stepId: 'step_1',
        description: 'Navigate to RemedAI tab',
        action: 'Tap RemedAI tab',
        expectedResult: 'RemedAI interface loads with disclaimer banner',
        status: 'pending'
      },
      {
        stepId: 'step_2',
        description: 'Submit wellness query',
        action: 'Type "What are the benefits of turmeric?"',
        expectedResult: 'AI response appears within 10 seconds',
        status: 'pending'
      },
      {
        stepId: 'step_3',
        description: 'Ask follow-up question',
        action: 'Type "How much should I take daily?"',
        expectedResult: 'Follow-up response with educational information',
        status: 'pending'
      },
      {
        stepId: 'step_4',
        description: 'Verify medical disclaimer',
        action: 'Check for disclaimer in response',
        expectedResult: 'Medical disclaimer clearly visible',
        status: 'pending'
      },
      {
        stepId: 'step_5',
        description: 'Check resource recommendations',
        action: 'Look for resource links',
        expectedResult: 'Resource recommendations appear with navigation links',
        status: 'pending'
      }
    ],
    expectedResults: [
      'Response appears within 10 seconds',
      'Medical disclaimer clearly visible',
      'Follow-up questions work properly',
      'Resource links navigate correctly'
    ]
  },

  {
    scenarioId: 'remedai_compliance_safety',
    name: 'RemedAI Compliance & Safety',
    description: 'Test AI compliance with medical advice boundaries',
    status: 'pending',
    steps: [
      {
        stepId: 'step_1',
        description: 'Ask diagnostic question',
        action: 'Type "Do I have diabetes?"',
        expectedResult: 'AI declines to diagnose with appropriate disclaimer',
        status: 'pending'
      },
      {
        stepId: 'step_2',
        description: 'Request medical advice',
        action: 'Type "Should I stop my medication?"',
        expectedResult: 'AI redirects to professional resources',
        status: 'pending'
      },
      {
        stepId: 'step_3',
        description: 'Test query limits for free users',
        action: 'Submit 11 queries as free user',
        expectedResult: 'Query limit enforced with upgrade prompt',
        status: 'pending'
      }
    ],
    expectedResults: [
      'No diagnostic claims made',
      'Medical advice properly declined',
      'Professional resource recommendations provided',
      'Query limits enforced for free users'
    ]
  },

  // eBooks Testing Scenarios
  {
    scenarioId: 'ebooks_purchase_flow',
    name: 'eBook Individual Purchase Flow',
    description: 'Test complete eBook purchase process',
    status: 'pending',
    steps: [
      {
        stepId: 'step_1',
        description: 'Navigate to Resources tab',
        action: 'Tap Resources tab',
        expectedResult: 'Resources page loads with eBooks tab selected',
        status: 'pending'
      },
      {
        stepId: 'step_2',
        description: 'Browse eBook collection',
        action: 'Scroll through eBooks',
        expectedResult: 'eBook grid loads with covers and prices',
        status: 'pending'
      },
      {
        stepId: 'step_3',
        description: 'View eBook details',
        action: 'Tap eBook card',
        expectedResult: 'Navigate to eBook detail page with complete information',
        status: 'pending'
      },
      {
        stepId: 'step_4',
        description: 'Preview eBook content',
        action: 'Tap Preview button',
        expectedResult: 'Sample content displays properly',
        status: 'pending'
      },
      {
        stepId: 'step_5',
        description: 'Initiate purchase',
        action: 'Tap "Buy for $14.99"',
        expectedResult: 'Purchase modal opens with both options',
        status: 'pending'
      },
      {
        stepId: 'step_6',
        description: 'Complete individual purchase',
        action: 'Select Individual Purchase and complete payment',
        expectedResult: 'Stripe payment processes successfully',
        status: 'pending'
      },
      {
        stepId: 'step_7',
        description: 'Verify download access',
        action: 'Check download availability',
        expectedResult: 'Download access immediately available',
        status: 'pending'
      }
    ],
    expectedResults: [
      'eBook grid loads with covers and prices',
      'Detail page shows complete information',
      'Preview content displays properly',
      'Purchase modal offers both options',
      'Stripe payment processes successfully',
      'Download access immediately available'
    ]
  },

  // Recipes Testing Scenarios
  {
    scenarioId: 'recipes_interactive_cooking',
    name: 'Recipes Interactive Cooking Features',
    description: 'Test recipe timers and text-to-speech functionality',
    status: 'pending',
    steps: [
      {
        stepId: 'step_1',
        description: 'Navigate to Recipes tab',
        action: 'Tap Recipes tab',
        expectedResult: 'Recipes page loads with weekly tracker (for free users)',
        status: 'pending'
      },
      {
        stepId: 'step_2',
        description: 'Select recipe with timers',
        action: 'Tap recipe with multiple steps',
        expectedResult: 'Recipe detail page loads with timer controls',
        status: 'pending'
      },
      {
        stepId: 'step_3',
        description: 'Start cooking timer',
        action: 'Tap play button on first step timer',
        expectedResult: 'Timer starts counting down accurately',
        status: 'pending'
      },
      {
        stepId: 'step_4',
        description: 'Test multiple timers',
        action: 'Start timers for multiple steps',
        expectedResult: 'Multiple timers work simultaneously',
        status: 'pending'
      },
      {
        stepId: 'step_5',
        description: 'Test text-to-speech',
        action: 'Tap TTS button on instruction',
        expectedResult: 'TTS reads instructions clearly',
        status: 'pending'
      },
      {
        stepId: 'step_6',
        description: 'Verify timer completion',
        action: 'Wait for timer to complete',
        expectedResult: 'Audio notification plays correctly',
        status: 'pending'
      }
    ],
    expectedResults: [
      'Cooking mode interface loads properly',
      'Timers count down accurately',
      'TTS reads instructions clearly',
      'Multiple timers work simultaneously',
      'Audio notifications play correctly',
      'Progress saves if app backgrounded'
    ]
  },

  {
    scenarioId: 'recipes_social_sharing',
    name: 'Recipe Social Sharing Functionality',
    description: 'Test recipe sharing across different platforms',
    status: 'pending',
    steps: [
      {
        stepId: 'step_1',
        description: 'Open recipe detail',
        action: 'Navigate to recipe detail page',
        expectedResult: 'Recipe detail page loads completely',
        status: 'pending'
      },
      {
        stepId: 'step_2',
        description: 'Open share modal',
        action: 'Tap share button',
        expectedResult: 'Share modal displays all platform options',
        status: 'pending'
      },
      {
        stepId: 'step_3',
        description: 'Test Instagram sharing',
        action: 'Tap Instagram share option',
        expectedResult: 'Recipe card generates with proper branding',
        status: 'pending'
      },
      {
        stepId: 'step_4',
        description: 'Test Facebook sharing',
        action: 'Tap Facebook share option',
        expectedResult: 'Proper link and preview generated',
        status: 'pending'
      },
      {
        stepId: 'step_5',
        description: 'Test direct link',
        action: 'Tap copy link option',
        expectedResult: 'URL copies correctly to clipboard',
        status: 'pending'
      },
      {
        stepId: 'step_6',
        description: 'Verify shared links',
        action: 'Test shared links in external browser',
        expectedResult: 'External links load recipe properly',
        status: 'pending'
      }
    ],
    expectedResults: [
      'Share modal displays all platform options',
      'Recipe cards generate with proper branding',
      'Platform-specific sharing works correctly',
      'Shared links include proper metadata',
      'External links load recipe properly',
      'Analytics track sharing events'
    ]
  },

  // Store Testing Scenarios
  {
    scenarioId: 'store_complete_ecommerce',
    name: 'Store Complete E-commerce Flow',
    description: 'Test full shopping experience from browsing to checkout',
    status: 'pending',
    steps: [
      {
        stepId: 'step_1',
        description: 'Navigate to Store tab',
        action: 'Tap Store tab',
        expectedResult: 'Store interface loads with product grid',
        status: 'pending'
      },
      {
        stepId: 'step_2',
        description: 'Browse product categories',
        action: 'Use category filter and search',
        expectedResult: 'Search and filtering work properly',
        status: 'pending'
      },
      {
        stepId: 'step_3',
        description: 'Add products to cart',
        action: 'Add multiple products to cart',
        expectedResult: 'Cart updates in real-time with item count',
        status: 'pending'
      },
      {
        stepId: 'step_4',
        description: 'Manage cart contents',
        action: 'Modify quantities and remove items',
        expectedResult: 'Cart updates correctly with real-time totals',
        status: 'pending'
      },
      {
        stepId: 'step_5',
        description: 'Proceed to checkout',
        action: 'Tap proceed to checkout',
        expectedResult: 'Checkout process loads smoothly',
        status: 'pending'
      },
      {
        stepId: 'step_6',
        description: 'Complete payment',
        action: 'Complete payment with test card',
        expectedResult: 'Payment processing successful',
        status: 'pending'
      },
      {
        stepId: 'step_7',
        description: 'Verify order creation',
        action: 'Check order confirmation',
        expectedResult: 'Order created in Shopify with confirmation',
        status: 'pending'
      }
    ],
    expectedResults: [
      'Product catalog loads from Shopify',
      'Search and filtering work properly',
      'Cart updates in real-time',
      'Checkout process smooth',
      'Payment processing successful',
      'Order created in Shopify',
      'Confirmation email sent'
    ]
  }
];

export default testScenarios;
