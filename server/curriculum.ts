export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  conceptTag: string;
}

export interface LearningTopic {
  trackId: string;
  trackName: string;
  category: 'Programming' | 'Core CS' | 'Web & App' | 'Data & AI' | 'Cloud & Security' | 'Career & Aptitude';
  topicId: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedHours: number;
  introduction: string;
  whatItMeans: string;
  whyImportant: string;
  prerequisites: string[];
  stepByStepInstructions: string[];
  detailedExplanation: string[];
  simpleExampleTitle: string;
  simpleExampleCode: string;
  simpleExampleWalkthrough: string;
  realWorldApplications: string[];
  practicalExercise: {
    prompt: string;
    starterCode: string;
    expectedAnswerKeywords: string[];
    hint: string;
    solutionExplanation: string;
  };
  dailyLearningTasks: string[];
  assignment: {
    title: string;
    instructions: string;
    deliverableFormat: string;
  };
  miniProject: {
    title: string;
    objective: string;
    features: string[];
  };
  linkedMockCategory: string;
  recommendedNextTopicId: string;
  recommendedNextLabel: string;
  quizPool: QuizQuestion[];
}

export const LEARNING_TRACKS: LearningTopic[] = [
  {
    trackId: 'c-programming',
    trackName: 'C Programming',
    category: 'Programming',
    topicId: 'c-pointers-memory',
    title: 'Memory, Variables & Pointers in C',
    difficulty: 'Beginner',
    estimatedHours: 4,
    introduction: 'C is the foundational systems language behind operating systems, compilers, and embedded firmware. Understanding how C stores variables in memory unlocks how every higher-level language works underneath.',
    whatItMeans: 'A pointer is simply a variable that stores the memory address of another variable rather than holding a plain value directly.',
    whyImportant: 'Technical interviews for core engineering, embedded systems, and campus placement MCQs heavily test C memory layout, pointer arithmetic, and call-by-reference.',
    prerequisites: ['Basic familiarity with variables and loops (or zero prior code — start with Step 1 below)'],
    stepByStepInstructions: [
      'Understand how RAM assigns numbered byte addresses to every declared integer or character.',
      'Use the address-of operator (&) to inspect where a variable lives in memory.',
      'Declare a pointer variable using * (e.g., int *ptr = &score;) and dereference it to read or modify the target value.',
      'Trace pass-by-value vs pass-by-pointer inside a swap function.'
    ],
    detailedExplanation: [
      'When you write int age = 20;, the compiler reserves 4 bytes in stack memory and labels that location "age".',
      'If you pass age to a function normally (pass-by-value), the function receives a separate copy. Changing the copy leaves the original unchanged.',
      'By passing &age (its address) into a parameter int *p, the function can directly update the original variable via *p.'
    ],
    simpleExampleTitle: 'Swapping Two Numbers Using Pointers',
    simpleExampleCode: `#include <stdio.h>

void swap(int *a, int *b) {
    int temp = *a; // read value at address a
    *a = *b;       // write value at b into address a
    *b = temp;     // write temp into address b
}

int main() {
    int x = 10, y = 25;
    swap(&x, &y);
    printf("x = %d, y = %d\\n", x, y); // Output: x = 25, y = 10
    return 0;
}`,
    simpleExampleWalkthrough: 'swap(&x, &y) sends memory addresses instead of copies. Inside swap, *a accesses x directly in main(), so both variables swap permanently.',
    realWorldApplications: ['Linux kernel device drivers', 'Microcontroller & IoT firmware', 'Database storage engines and Python/JVM interpreters'],
    practicalExercise: {
      prompt: 'If int n = 15; int *p = &n; *p = *p + 5; what will printf("%d", n) output, and why?',
      starterCode: 'int n = 15;\nint *p = &n;\n*p = *p + 5;\n// Output of n = ?',
      expectedAnswerKeywords: ['20'],
      hint: '*p modifies the value stored at the address of n.',
      solutionExplanation: 'n becomes 20 because p points directly to n’s memory address; updating *p mutates n in place.'
    },
    dailyLearningTasks: ['Day 1: Trace 5 memory box diagrams for int, char, and float addresses', 'Day 2: Write swap() and array-sum() functions using pointers', 'Day 3: Complete the C Memory assignment and quiz'],
    assignment: {
      title: 'Pointer Array Traversal Lab',
      instructions: 'Write or describe a C function reverseArray(int *arr, int n) that reverses an integer array in-place using two pointers (start and end) without creating a second array.',
      deliverableFormat: 'Paste your C code or step-by-step logic explanation.'
    },
    miniProject: {
      title: 'CLI Student Marks Statistics Utility in C',
      objective: 'Build a console C program that dynamically allocates an array with malloc(), computes mean/min/max via pointer traversal, and frees memory cleanly.',
      features: ['Dynamic array sizing with malloc/free', 'Pointer-based min/max/average functions', 'Input validation for negative marks']
    },
    linkedMockCategory: 'C Programming',
    recommendedNextTopicId: 'cpp-oop-stl',
    recommendedNextLabel: 'C++ OOP & STL Containers',
    quizPool: [
      { id: 'c1', question: 'Which operator retrieves the memory address of a variable in C?', options: ['*', '&', '->', '%'], correctIndex: 1, explanation: '& is the address-of operator, whereas * declares or dereferences a pointer.', conceptTag: 'Address Operator' },
      { id: 'c2', question: 'What happens when you dereference an uninitialized pointer?', options: ['It automatically returns 0', 'Undefined behavior / segmentation fault risk', 'It allocates 4 bytes safely', 'It prints the variable name'], correctIndex: 1, explanation: 'An uninitialized pointer holds a garbage address; dereferencing it causes undefined behavior or crashes.', conceptTag: 'Null & Wild Pointers' },
      { id: 'c3', question: 'Why does pass-by-pointer allow a C function to modify caller variables?', options: ['It duplicates the entire stack frame', 'It gives the function the caller variable’s memory address', 'It turns local variables into globals', 'C does not support pass-by-value'], correctIndex: 1, explanation: 'Passing &x lets the callee write directly to x’s memory address via *ptr.', conceptTag: 'Pass by Pointer' },
      { id: 'c4', question: 'If int arr[4] = {10, 20, 30, 40}; what is *(arr + 2)?', options: ['12', '20', '30', '40'], correctIndex: 2, explanation: 'arr decays to &arr[0]; adding 2 advances by 2 * sizeof(int) bytes to arr[2], which is 30.', conceptTag: 'Pointer Arithmetic' }
    ]
  },
  {
    trackId: 'cpp',
    trackName: 'C++',
    category: 'Programming',
    topicId: 'cpp-oop-stl',
    title: 'Object-Oriented Design & C++ STL Vectors/Maps',
    difficulty: 'Beginner',
    estimatedHours: 5,
    introduction: 'C++ combines low-level speed with Object-Oriented Programming and the Standard Template Library (STL), making it the top choice for competitive programming and high-performance systems.',
    whatItMeans: 'Classes bundle data and behavior into reusable blueprints, while STL provides battle-tested containers like vector, unordered_map, and sort().',
    whyImportant: 'Mastering vector, map, and references lets you solve DSA coding interview problems in half the time with zero manual memory leaks.',
    prerequisites: ['Variables, conditionals, and loops (helpful: C Memory basics)'],
    stepByStepInstructions: [
      'Define a class with private attributes and public constructor/methods.',
      'Use std::vector<int> instead of fixed-size C arrays for dynamic lists.',
      'Use std::unordered_map for O(1) average frequency counting.',
      'Pass large containers by const reference (const vector<int>&) to avoid expensive copies.'
    ],
    detailedExplanation: [
      'Unlike raw arrays, std::vector automatically resizes when push_back() is called and cleans up its memory when leaving scope (RAII).',
      'Passing a vector by value copies every element (O(N) overhead). Passing by const reference (&) reads the original safely in O(1) time.'
    ],
    simpleExampleTitle: 'Counting Word Frequencies with unordered_map',
    simpleExampleCode: `#include <iostream>
#include <vector>
#include <unordered_map>
using namespace std;

int main() {
    vector<string> skills = {"python", "sql", "python", "cpp"};
    unordered_map<string, int> freq;
    for (const string& s : skills) {
        freq[s]++;
    }
    cout << "python count: " << freq["python"] << endl; // 2
    return 0;
}`,
    simpleExampleWalkthrough: 'The range-based for loop iterates by const reference without copying strings, incrementing each frequency inside the hash map.',
    realWorldApplications: ['Game engines (Unreal Engine)', 'High-frequency trading & financial engines', 'Competitive programming & Google/Amazon coding rounds'],
    practicalExercise: {
      prompt: 'Why should we write (const vector<int>& nums) instead of (vector<int> nums) in a read-only C++ function?',
      starterCode: 'int sumElements(const vector<int>& nums) { ... }',
      expectedAnswerKeywords: ['copy', 'reference', 'o(1)', 'modify', 'avoid'],
      hint: 'Think about memory copying vs read-only access.',
      solutionExplanation: 'const & avoids copying the entire vector (saving O(N) time and memory) while preventing accidental modification.'
    },
    dailyLearningTasks: ['Day 1: Build a Student class with constructor & getter methods', 'Day 2: Practice vector sorting with custom lambdas', 'Day 3: Solve 3 frequency-counting problems using unordered_map'],
    assignment: {
      title: 'Library Book Inventory Class',
      instructions: 'Design a Book class and store a collection in a std::vector<Book>, implementing a search function passed by const reference.',
      deliverableFormat: 'Submit class design and search loop logic.'
    },
    miniProject: {
      title: 'Fast Prefix Autocomplete Index in C++',
      objective: 'Store a dictionary of technical terms in a sorted vector and perform binary search (lower_bound) for prefix suggestions.',
      features: ['Class encapsulation', 'std::sort and std::lower_bound usage', 'Benchmark timing comparison']
    },
    linkedMockCategory: 'DSA',
    recommendedNextTopicId: 'python-core',
    recommendedNextLabel: 'Python Core Foundations',
    quizPool: [
      { id: 'cpp1', question: 'What is the average time complexity of lookup in std::unordered_map?', options: ['O(N)', 'O(log N)', 'O(1)', 'O(N log N)'], correctIndex: 2, explanation: 'unordered_map uses a hash table, providing O(1) average lookup.', conceptTag: 'STL Containers' },
      { id: 'cpp2', question: 'Which keyword prevents a reference parameter from being modified inside a function?', options: ['static', 'const', 'virtual', 'inline'], correctIndex: 1, explanation: 'const T& gives read-only reference access without copying.', conceptTag: 'Const Correctness' },
      { id: 'cpp3', question: 'Which STL container keeps keys automatically sorted at all times?', options: ['unordered_map', 'stack', 'map', 'queue'], correctIndex: 2, explanation: 'std::map uses a balanced Red-Black tree to keep keys in sorted order with O(log N) operations.', conceptTag: 'Ordered Map' },
      { id: 'cpp4', question: 'What does RAII ensure for std::vector?', options: ['Manual free() is required', 'Memory is automatically released when vector goes out of scope', 'Elements are always sorted', 'Size cannot exceed 100'], correctIndex: 1, explanation: 'Resource Acquisition Is Initialization ties heap memory lifetime to object scope.', conceptTag: 'Memory Safety' }
    ]
  },
  {
    trackId: 'python',
    trackName: 'Python',
    category: 'Programming',
    topicId: 'python-core',
    title: 'Python Data Structures, Functions & Comprehensions',
    difficulty: 'Beginner',
    estimatedHours: 4,
    introduction: 'Python is the most versatile language for beginners, backend APIs, automation, and AI/ML. Its readable syntax lets you focus on logic rather than boilerplate.',
    whatItMeans: 'Python core fluency means choosing cleanly between lists (ordered), dictionaries (key-value lookup), sets (unique items), and writing modular functions.',
    whyImportant: 'Almost every AI, Data Science, and rapid prototyping internship requires clean Pythonic code and dictionary/list manipulation.',
    prerequisites: ['None — designed for complete beginners'],
    stepByStepInstructions: [
      'Understand dynamic variables, strings, and f-string formatting.',
      'Practice list indexing, slicing, and list comprehensions.',
      'Use dictionaries (.get(), .items()) for structured JSON-like records.',
      'Write pure, testable functions with default arguments and type hints.'
    ],
    detailedExplanation: [
      'A Python list [10, 20, 30] preserves order and allows duplicates. A set {10, 20} removes duplicates and checks membership in O(1) average time.',
      'Using dict.get(key, 0) prevents KeyError crashes when counting items or parsing optional API payloads.'
    ],
    simpleExampleTitle: 'Filtering Top-Scoring Students with Comprehensions & Dicts',
    simpleExampleCode: `scores = {"Ananya": 88, "Rohan": 54, "Meera": 92}

# List comprehension to extract honor-roll names
honor_roll = [name for name, score in scores.items() if score >= 80]
print(f"Honor Roll: {honor_roll}")  # ['Ananya', 'Meera']`,
    simpleExampleWalkthrough: 'scores.items() yields (key, value) pairs. The comprehension filters students scoring >= 80 into a crisp new list in one readable line.',
    realWorldApplications: ['FastAPI & Django web backends', 'Pandas data cleaning pipelines', 'LLM & Machine Learning workflows'],
    practicalExercise: {
      prompt: 'Given nums = [1, 2, 2, 3, 4, 4], what does len(set(nums)) return and why?',
      starterCode: 'nums = [1, 2, 2, 3, 4, 4]\nprint(len(set(nums)))',
      expectedAnswerKeywords: ['4', 'unique', 'duplicate'],
      hint: 'Sets automatically deduplicate values.',
      solutionExplanation: 'It returns 4 because converting to a set removes duplicate 2 and 4, leaving {1, 2, 3, 4}.'
    },
    dailyLearningTasks: ['Day 1: Write 5 list comprehensions replacing for-loops', 'Day 2: Parse a nested dictionary representing a student profile', 'Day 3: Complete the Python Core assignment & quiz'],
    assignment: {
      title: 'Log File Frequency Aggregator',
      instructions: 'Write a Python function count_errors(logs: list[str]) -> dict[str, int] that counts occurrences of each error code cleanly using .get().',
      deliverableFormat: 'Paste your Python function and sample input/output.'
    },
    miniProject: {
      title: 'CLI Expense & Budget Anomaly Tracker',
      objective: 'Parse weekly CSV transactions and alert the user if any category exceeds 30% above its 4-week rolling average.',
      features: ['CSV DictReader parsing', 'Dictionary category aggregation', 'Formatted summary report']
    },
    linkedMockCategory: 'Python',
    recommendedNextTopicId: 'dsa-arrays-hashing',
    recommendedNextLabel: 'DSA: Arrays, Hashing & Big-O',
    quizPool: [
      { id: 'py1', question: 'Which Python data structure guarantees unique elements and O(1) membership checks?', options: ['list', 'tuple', 'set', 'string'], correctIndex: 2, explanation: 'Sets are hash-backed collections of unique elements.', conceptTag: 'Sets' },
      { id: 'py2', question: 'What does my_dict.get("role", "Student") return if "role" is missing?', options: ['Raises KeyError', 'None', '"Student"', 'False'], correctIndex: 2, explanation: 'The second argument to .get() acts as a safe default fallback.', conceptTag: 'Dictionaries' },
      { id: 'py3', question: 'What is the output of [x * 2 for x in [1, 2, 3] if x > 1]?', options: ['[2, 4, 6]', '[4, 6]', '[2, 3]', '[1, 4, 6]'], correctIndex: 1, explanation: 'Only 2 and 3 satisfy x > 1, producing [4, 6].', conceptTag: 'Comprehensions' },
      { id: 'py4', question: 'Why is a tuple often preferred over a list for fixed coordinates like (lat, lng)?', options: ['Tuples are mutable', 'Tuples are immutable and communicate fixed structure', 'Tuples sort faster automatically', 'Lists cannot hold floats'], correctIndex: 1, explanation: 'Immutability protects fixed records from accidental mutation and allows use as dict keys.', conceptTag: 'Tuples' }
    ]
  },
  {
    trackId: 'java',
    trackName: 'Java',
    category: 'Programming',
    topicId: 'java-oop-collections',
    title: 'Java OOP Principles & Collections Framework',
    difficulty: 'Intermediate',
    estimatedHours: 5,
    introduction: 'Java powers enterprise backend services, Android apps, and large-scale fintech platforms through strong static typing and JVM portability.',
    whatItMeans: 'Object-Oriented Programming organizes code around Interfaces, Inheritance, Encapsulation, and Polymorphism paired with Java Collections (ArrayList, HashMap).',
    whyImportant: 'Service and product placement interviews frequently ask OOP design questions, interface vs abstract class comparisons, and HashMap internals.',
    prerequisites: ['Basic programming variables, loops, and functions'],
    stepByStepInstructions: [
      'Separate contracts (interfaces) from concrete implementations.',
      'Encapsulate fields as private and validate state inside constructors/setters.',
      'Use ArrayList<T> and HashMap<K, V> with generics for type-safe collections.',
      'Override equals() and hashCode() whenever storing custom objects in a HashSet or HashMap.'
    ],
    detailedExplanation: [
      'Polymorphism allows a List<PaymentMethod> to hold both UpiPayment and CardPayment objects, calling .pay() uniformly without if-else chains.',
      'Java generics (<String, Integer>) catch type mismatches at compile time instead of crashing in production.'
    ],
    simpleExampleTitle: 'Polymorphic Notification Interface in Java',
    simpleExampleCode: `interface Notifier {
    void send(String message);
}

class EmailNotifier implements Notifier {
    public void send(String message) {
        System.out.println("Email sent: " + message);
    }
}`,
    simpleExampleWalkthrough: 'By coding to the Notifier interface, your service can swap EmailNotifier for SmsNotifier without rewriting business logic.',
    realWorldApplications: ['Spring Boot microservices', 'Banking & payment gateways', 'Android enterprise apps'],
    practicalExercise: {
      prompt: 'When you put a custom Student object as a key in a HashMap, which two Object methods must you override together?',
      starterCode: 'class Student { int id; String name; /* override what? */ }',
      expectedAnswerKeywords: ['equals', 'hashcode'],
      hint: 'HashMap first computes a bucket index, then checks equality.',
      solutionExplanation: 'You must override both hashCode() and equals() so equal objects map to the same hash bucket and match properly.'
    },
    dailyLearningTasks: ['Day 1: Model an interface + 2 implementing classes', 'Day 2: Practice ArrayList sorting with Comparator', 'Day 3: Review HashMap collision handling & take the Java quiz'],
    assignment: {
      title: 'University Course Enrollment Model',
      instructions: 'Design an interface Enrollable and implement Course and Workshop classes stored in a Map<String, List<String>>.',
      deliverableFormat: 'Paste your class & method outline.'
    },
    miniProject: {
      title: 'Console Banking Ledger with Exception Handling',
      objective: 'Create Account, SavingsAccount, and custom InsufficientFundsException classes with transaction history stored in an ArrayList.',
      features: ['Inheritance & method overriding', 'Custom checked exception', 'Immutable transaction log']
    },
    linkedMockCategory: 'Java',
    recommendedNextTopicId: 'dsa-arrays-hashing',
    recommendedNextLabel: 'DSA: Arrays, Hashing & Big-O',
    quizPool: [
      { id: 'jv1', question: 'Which OOP concept hides internal object state behind controlled methods?', options: ['Polymorphism', 'Encapsulation', 'Overloading', 'Serialization'], correctIndex: 1, explanation: 'Encapsulation restricts direct field access via private modifiers and exposes validated methods.', conceptTag: 'Encapsulation' },
      { id: 'jv2', question: 'What is a key difference between an interface and an abstract class in modern Java?', options: ['A class can implement multiple interfaces but extend only one class', 'Interfaces can never have methods', 'Abstract classes cannot have constructors', 'Interfaces execute faster'], correctIndex: 0, explanation: 'Java supports multiple interface implementation, whereas class inheritance is single.', conceptTag: 'Interfaces' },
      { id: 'jv3', question: 'Which collection does NOT allow duplicate elements?', options: ['ArrayList', 'LinkedList', 'HashSet', 'Vector'], correctIndex: 2, explanation: 'HashSet enforces uniqueness using hashCode() and equals().', conceptTag: 'Collections' },
      { id: 'jv4', question: 'Why is String immutable in Java?', options: ['To prevent loops', 'For thread safety, caching hashcodes, and String pool security', 'Because JVM lacks heap memory', 'Strings cannot be concatenated'], correctIndex: 1, explanation: 'Immutability enables safe String interning, security for URLs/DB strings, and thread safety.', conceptTag: 'JVM Strings' }
    ]
  },
  {
    trackId: 'dsa',
    trackName: 'Data Structures & Algorithms',
    category: 'Core CS',
    topicId: 'dsa-arrays-hashing',
    title: 'Arrays, Hash Maps & Big-O Complexity',
    difficulty: 'Intermediate',
    estimatedHours: 6,
    introduction: 'Data Structures & Algorithms (DSA) is the universal language of technical interviews. It trains you to turn brute-force O(N^2) solutions into clean O(N) algorithms.',
    whatItMeans: 'Big-O measures how runtime and memory scale as input size N grows, while Hash Maps trade small O(N) space for instant O(1) lookups.',
    whyImportant: 'Almost 100% of software engineering internship coding rounds ask array, sliding window, two-pointer, or hash-map problems.',
    prerequisites: ['Basic fluency in Python, C++, Java, or JavaScript'],
    stepByStepInstructions: [
      'Always analyze the brute-force solution first and compute its Big-O time and space.',
      'Spot nested loops doing repeated searches—those are prime candidates for a Hash Map.',
      'Practice the Two-Pointer technique on sorted arrays to eliminate inner loops.',
      'Walk through edge cases: empty array, single element, duplicates, and negative numbers.'
    ],
    detailedExplanation: [
      'Consider Two Sum: finding two numbers summing to target. Checking every pair with two loops takes O(N^2) time.',
      'By storing seen numbers in a hash map {value: index}, each element checks if (target - current) was already seen in O(1) time, reducing total runtime to O(N).'
    ],
    simpleExampleTitle: 'O(N) Two-Sum Using a Hash Map (Python)',
    simpleExampleCode: `def two_sum(nums, target):
    seen = {}  # value -> index
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []`,
    simpleExampleWalkthrough: 'Each element is visited once. Dictionary lookup takes O(1) average time, yielding O(N) time and O(N) space.',
    realWorldApplications: ['Search engine inverted indexes', 'Database join hash tables', 'Rate limiters & deduplication caches'],
    practicalExercise: {
      prompt: 'If an O(N^2) algorithm takes 1 millisecond for N = 1,000 items, roughly how long will it take for N = 10,000 items?',
      starterCode: 'N1 = 1000 -> 1ms\nN2 = 10000 (10x larger)\nO(N^2) scaling = ?',
      expectedAnswerKeywords: ['100', '100ms'],
      hint: '10x input size squared = 10^2 = 100x runtime.',
      solutionExplanation: 'It takes ~100 ms because increasing N by 10x scales O(N^2) work by 10^2 = 100x.'
    },
    dailyLearningTasks: ['Day 1: Trace Two Sum & Contains Duplicate on paper', 'Day 2: Solve Valid Anagram & Group Anagrams using frequency maps', 'Day 3: Practice Two-Pointer palindrome and sorted pair sum'],
    assignment: {
      title: 'Sliding Window Maximum Sum Subarray',
      instructions: 'Explain how a fixed sliding window of size K reduces computing max subarray sum from O(N*K) to O(N). Write pseudocode or real code.',
      deliverableFormat: 'Submit complexity derivation and sliding window logic.'
    },
    miniProject: {
      title: 'Algorithm Complexity Visualizer & Benchmark Script',
      objective: 'Time O(N^2) duplicate detection vs O(N) Set-based detection across N=500, 2000, and 10000 inputs.',
      features: ['Automated timing harness', 'CSV comparison output', 'Edge case test suite']
    },
    linkedMockCategory: 'DSA',
    recommendedNextTopicId: 'sql-queries',
    recommendedNextLabel: 'Database Management & SQL',
    quizPool: [
      { id: 'dsa1', question: 'What is the time complexity of Binary Search on a sorted array of size N?', options: ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)'], correctIndex: 1, explanation: 'Each comparison halves the remaining search space, taking log2(N) steps.', conceptTag: 'Time Complexity' },
      { id: 'dsa2', question: 'Which data structure follows Last-In, First-Out (LIFO) ordering?', options: ['Queue', 'Min-Heap', 'Stack', 'Hash Map'], correctIndex: 2, explanation: 'A Stack pushes and pops from the top (LIFO), used in function call frames and undo history.', conceptTag: 'Stacks' },
      { id: 'dsa3', question: 'How do you optimize Two Sum from O(N^2) to O(N)?', options: ['Sort twice', 'Store visited elements in a Hash Map', 'Use recursion', 'Use a Queue'], correctIndex: 1, explanation: 'A Hash Map lets you check for (target - x) in O(1) average time.', conceptTag: 'Hash Maps' },
      { id: 'dsa4', question: 'What is the worst-case space complexity of storing N unique elements in a Hash Set?', options: ['O(1)', 'O(log N)', 'O(N)', 'O(N^2)'], correctIndex: 2, explanation: 'Storing up to N items requires linear O(N) auxiliary memory.', conceptTag: 'Space Complexity' }
    ]
  },
  {
    trackId: 'html-css-js',
    trackName: 'HTML, CSS, JavaScript',
    category: 'Web & App',
    topicId: 'web-foundations',
    title: 'Semantic HTML, Responsive Flexbox/Grid & Async JS',
    difficulty: 'Beginner',
    estimatedHours: 5,
    introduction: 'Every web application runs on three pillars: HTML for semantic structure, CSS for responsive layout, and JavaScript for interactive logic and API calls.',
    whatItMeans: 'Semantic tags (<header>, <main>, <nav>) describe meaning to browsers and screen readers, while async/await lets JS fetch server data without freezing the page.',
    whyImportant: 'Frontend and full-stack internships test DOM manipulation, Flexbox alignment, and Promises/async-await error handling.',
    prerequisites: ['None — beginner friendly'],
    stepByStepInstructions: [
      'Structure pages with semantic landmarks instead of endless <div> tags.',
      'Use CSS Flexbox for 1D rows/navbars and CSS Grid for 2D responsive card layouts.',
      'Attach event listeners cleanly and validate form inputs before submission.',
      'Use async/await with try/catch and response.ok checks when calling fetch().'
    ],
    detailedExplanation: [
      'A common beginner bug with fetch() is assuming it throws on HTTP 404 or 500 errors. fetch() only rejects on network failure—you must check if (!res.ok) throw new Error(...).',
      'Semantic buttons (<button>) give free keyboard navigation (Enter/Space) and accessibility focus, whereas clickable <div> elements break keyboard users.'
    ],
    simpleExampleTitle: 'Safe Async Fetch with Loading & Error State',
    simpleExampleCode: `async function loadProfile(userId) {
  try {
    const res = await fetch(\`/api/users/\${encodeURIComponent(userId)}\`);
    if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Failed to fetch profile:", err);
    return null;
  }
}`,
    simpleExampleWalkthrough: 'encodeURIComponent prevents URL injection, res.ok catches server errors, and try/catch handles network failures gracefully.',
    realWorldApplications: ['Interactive SaaS dashboards', 'Accessible government & enterprise portals', 'Progressive Web Apps'],
    practicalExercise: {
      prompt: 'Why does fetch("/api/login") NOT enter the catch() block when the server returns HTTP 401 Unauthorized?',
      starterCode: 'try { const r = await fetch("/api/login"); } catch (e) { /* why not here on 401? */ }',
      expectedAnswerKeywords: ['ok', 'status', 'network', 'reject'],
      hint: 'Fetch only rejects on network failure, not HTTP error status codes.',
      solutionExplanation: 'fetch() resolves normally for any HTTP response (including 401/404/500); you must inspect r.ok or r.status manually.'
    },
    dailyLearningTasks: ['Day 1: Build a responsive 3-column Grid layout collapsing to 1 column on mobile', 'Day 2: Write accessible form validation without alert()', 'Day 3: Implement an async fetch helper with loading spinner state'],
    assignment: {
      title: 'Accessible Responsive Portfolio Card Grid',
      instructions: 'Design semantic HTML + CSS Grid rules for a responsive student project showcase with keyboard-focusable action links.',
      deliverableFormat: 'Paste HTML/CSS snippet or layout breakdown.'
    },
    miniProject: {
      title: 'Interactive Study Timer & Task Checklist',
      objective: 'Build a clean Pomodoro study widget using DOM state, local array filtering, and accessible button states.',
      features: ['Start/Pause/Reset timer', 'Category filter tabs', 'Keyboard accessible controls']
    },
    linkedMockCategory: 'Technical MCQs',
    recommendedNextTopicId: 'web-dev-fullstack',
    recommendedNextLabel: 'Full-Stack Web Development',
    quizPool: [
      { id: 'web1', question: 'Which HTML element is semantically correct for the primary page navigation links?', options: ['<div class="top">', '<nav>', '<section>', '<span>'], correctIndex: 1, explanation: '<nav> identifies major navigation blocks for assistive technologies.', conceptTag: 'Semantic HTML' },
      { id: 'web2', question: 'What does res.ok check on a JavaScript Fetch Response?', options: ['That the JSON parsed cleanly', 'That HTTP status is in the 200-299 range', 'That CORS is disabled', 'That cookies are stored'], correctIndex: 1, explanation: 'res.ok is true only for 2xx HTTP status codes.', conceptTag: 'Fetch API' },
      { id: 'web3', question: 'Which CSS property distributes extra space between Flex items along the main axis?', options: ['align-items', 'justify-content', 'flex-wrap', 'grid-template'], correctIndex: 1, explanation: 'justify-content aligns items along the main axis; align-items works on the cross axis.', conceptTag: 'CSS Flexbox' },
      { id: 'web4', question: 'Why should interactive actions use <button> instead of <div onClick>?', options: ['Buttons load faster', 'Buttons support keyboard focus, Enter/Space activation, and screen readers natively', 'Divs cannot receive click events', 'Buttons disable CSS'], correctIndex: 1, explanation: 'Native <button> elements ensure WCAG accessibility and keyboard support automatically.', conceptTag: 'Accessibility' }
    ]
  },
  {
    trackId: 'web-dev',
    trackName: 'Web Development',
    category: 'Web & App',
    topicId: 'web-dev-fullstack',
    title: 'REST APIs, React State & Full-Stack Architecture',
    difficulty: 'Intermediate',
    estimatedHours: 6,
    introduction: 'Modern web development connects reactive component UIs to stateless REST APIs backed by persistent databases.',
    whatItMeans: 'Full-stack architecture separates presentation (React components), API contracts (Express JSON routes), and persistence (SQLite/PostgreSQL).',
    whyImportant: 'Product startups expect interns to understand HTTP methods (GET/POST/PATCH/DELETE), status codes, validation, and React component lifecycles.',
    prerequisites: ['HTML, CSS, JavaScript basics'],
    stepByStepInstructions: [
      'Design clean REST endpoints around nouns (/api/projects, /api/projects/:id).',
      'Validate every incoming request body on the server before writing to the database.',
      'Return explicit status codes (201 Created, 400 Bad Request, 401 Unauthorized, 404 Not Found).',
      'Keep React state normalized and derive computed totals during render rather than duplicating state.'
    ],
    detailedExplanation: [
      'Never trust client-side validation alone—any user can send raw HTTP requests with curl or Postman. The backend must validate types, lengths, and ownership.',
      'In React, lifting shared state to the nearest common parent or context prevents stale duplicate copies across components.'
    ],
    simpleExampleTitle: 'Validated Express POST Endpoint Pattern',
    simpleExampleCode: `app.post('/api/projects', requireAuth, (req, res) => {
  const title = String(req.body?.title ?? '').trim();
  if (title.length < 3) {
    return res.status(400).json({ error: 'Title must be at least 3 characters' });
  }
  // Parameterized insert scoped to authenticated req.user.id
  const info = db.prepare('INSERT INTO projects (user_id, title) VALUES (?, ?)').run(req.user.id, title);
  res.status(201).json({ id: info.lastInsertRowid, title });
});`,
    simpleExampleWalkthrough: 'Notice three safeguards: requireAuth checks identity, title is trimmed and validated, and SQL uses ? placeholders.',
    realWorldApplications: ['SaaS platforms like Notion or Linear', 'Student portals & university ERP systems', 'E-commerce & booking engines'],
    practicalExercise: {
      prompt: 'Which HTTP status code should an API return when a client submits an empty required field, and which when a resource is successfully created?',
      starterCode: 'Validation failure = ???\nResource created = ???',
      expectedAnswerKeywords: ['400', '201'],
      hint: '4xx for client validation error, 20x for created resource.',
      solutionExplanation: '400 Bad Request for invalid client input, and 201 Created when a new record is inserted.'
    },
    dailyLearningTasks: ['Day 1: Map out 5 CRUD endpoints for a Student Task API', 'Day 2: Write a React form handling loading, error, and success states', 'Day 3: Complete assignment & assessment'],
    assignment: {
      title: 'Full-Stack API Contract Spec',
      instructions: 'Write the request/response JSON contract and validation rules for a Student Internship Application Tracker API (create, list, update status).',
      deliverableFormat: 'Submit route paths, methods, status codes, and validation checks.'
    },
    miniProject: {
      title: 'Campus Study Room Coordinator',
      objective: 'Build an interactive booking UI connected to Express + SQLite endpoints that prevent overlapping time slots.',
      features: ['REST API with overlap check', 'Filterable room list', 'Persistent booking history']
    },
    linkedMockCategory: 'Technical MCQs',
    recommendedNextTopicId: 'app-dev-mobile',
    recommendedNextLabel: 'Mobile App Development Foundations',
    quizPool: [
      { id: 'wd1', question: 'Why must server routes validate inputs even when the React frontend already checks them?', options: ['React validation is slow', 'Attackers or scripts can bypass the UI and call API routes directly', 'SQL requires frontend validation', 'Browsers disable HTML attributes'], correctIndex: 1, explanation: 'Client validation is UX; server validation is security and data integrity.', conceptTag: 'API Security' },
      { id: 'wd2', question: 'Which HTTP method is idempotent and intended for fetching data without side effects?', options: ['POST', 'GET', 'PATCH', 'CONNECT'], correctIndex: 1, explanation: 'GET requests read resources without modifying server state.', conceptTag: 'REST Semantics' },
      { id: 'wd3', question: 'In SQLite/SQL queries, why do we use ? parameter placeholders instead of string interpolation?', options: ['Shorter syntax', 'Prevents SQL injection by separating SQL structure from user data', 'Makes columns uppercase', 'Avoids primary keys'], correctIndex: 1, explanation: 'Parameterized queries treat user inputs strictly as values, blocking SQL injection.', conceptTag: 'SQL Safety' },
      { id: 'wd4', question: 'What HTTP status code means the caller is not authenticated?', options: ['200', '401', '404', '500'], correctIndex: 1, explanation: '401 Unauthorized indicates missing or invalid authentication credentials.', conceptTag: 'HTTP Status' }
    ]
  },
  {
    trackId: 'app-dev',
    trackName: 'App Development',
    category: 'Web & App',
    topicId: 'app-dev-mobile',
    title: 'Mobile Architecture, State & Offline-First UX',
    difficulty: 'Intermediate',
    estimatedHours: 5,
    introduction: 'Mobile apps live on constrained batteries, intermittent cellular networks, and touch-first viewports—requiring specialized architectural discipline.',
    whatItMeans: 'Cross-platform (React Native / Flutter) and native (Kotlin / Swift) development share core patterns: declarative UI trees, local caching, and responsive navigation stacks.',
    whyImportant: 'Mobile engineering roles test lifecycle awareness, list virtualization (FlatList/RecyclerView), and network retry/offline handling.',
    prerequisites: ['JavaScript/React or Java/Kotlin basics'],
    stepByStepInstructions: [
      'Design touch targets >= 44x44px and keep key actions within thumb reach.',
      'Use virtualized lists for long feeds so off-screen items do not exhaust RAM.',
      'Cache recent reads locally and handle offline/slow-network states gracefully.',
      'Separate UI screens from API service and storage layers.'
    ],
    detailedExplanation: [
      'Rendering 1,000 items inside a plain ScrollView creates 1,000 native views at once, causing frame drops. Virtualized lists recycle views as the user scrolls.',
      'Mobile users frequently lose connectivity in elevators or transit; optimistic UI or clear retry banners keep the app trustworthy.'
    ],
    simpleExampleTitle: 'Declarative Mobile Screen with Safe Area & Virtualized List Pattern',
    simpleExampleCode: `// Conceptual React Native / Cross-Platform Pattern
function OpportunityFeed({ items, isLoading, onRefresh }) {
  if (isLoading && items.length === 0) return <SkeletonList />;
  return (
    <VirtualizedList
      data={items}
      keyExtractor={(item) => item.id}
      refreshing={isLoading}
      onRefresh={onRefresh}
      renderItem={({ item }) => <OpportunityRow item={item} />}
    />
  );
}`,
    simpleExampleWalkthrough: 'Key extractors prevent unnecessary re-renders, pull-to-refresh keeps data fresh, and virtualization bounds memory usage.',
    realWorldApplications: ['Campus companion & transit apps', 'UPI & fintech mobile wallets', 'Health & habit tracking PWAs'],
    practicalExercise: {
      prompt: 'What problem occurs if you render 2,000 items in a basic ScrollView instead of a virtualized list (FlatList / RecyclerView)?',
      starterCode: '2000 items in ScrollView -> impact on memory and FPS?',
      expectedAnswerKeywords: ['memory', 'lag', 'jank', 'recycle', 'render'],
      hint: 'Think about creating 2,000 UI nodes simultaneously.',
      solutionExplanation: 'It mounts all 2,000 views into memory at once, causing high RAM consumption, slow startup, and dropped scroll frames.'
    },
    dailyLearningTasks: ['Day 1: Sketch a 3-tab mobile navigation flow for a student habit tracker', 'Day 2: Identify 4 offline error states and recovery actions', 'Day 3: Complete assignment & quiz'],
    assignment: {
      title: 'Offline-First Mobile Sync Design',
      instructions: 'Outline how a mobile flashcard app stores study progress offline and syncs cleanly when Wi-Fi returns without overwriting newer edits.',
      deliverableFormat: 'Write a 4-step sync protocol description.'
    },
    miniProject: {
      title: 'Responsive Mobile-First Campus Shuttle Tracker',
      objective: 'Create a thumb-friendly mobile layout showing next bus arrivals, favorite stops, and offline fallback notice.',
      features: ['>=44px touch controls', 'Cached last-known schedule', 'Live search filter']
    },
    linkedMockCategory: 'Technical MCQs',
    recommendedNextTopicId: 'sql-queries',
    recommendedNextLabel: 'Database Management & SQL',
    quizPool: [
      { id: 'app1', question: 'Why are virtualized lists (FlatList / RecyclerView) essential for long mobile feeds?', options: ['They increase font size', 'They only render visible rows and recycle views to save memory', 'They disable scrolling', 'They convert JSON to XML'], correctIndex: 1, explanation: 'View recycling keeps memory flat and scrolling smooth at 60fps.', conceptTag: 'Performance' },
      { id: 'app2', question: 'What is the minimum recommended touch target height for mobile buttons?', options: ['16px', '24px', '44px', '10px'], correctIndex: 2, explanation: '44px (44pt/48dp) ensures accurate finger tapping without mis-taps.', conceptTag: 'Mobile UX' },
      { id: 'app3', question: 'What should happen when a mobile app encounters a lost network connection during a read?', options: ['Crash silently', 'Show cached data if available plus a non-blocking retry option', 'Delete user account', 'Freeze touch input'], correctIndex: 1, explanation: 'Graceful degradation preserves usability and trust.', conceptTag: 'Offline UX' }
    ]
  },
  {
    trackId: 'sql-dbms',
    trackName: 'Database Management & SQL',
    category: 'Core CS',
    topicId: 'sql-queries',
    title: 'Relational Schemas, Joins & Query Aggregation',
    difficulty: 'Beginner',
    estimatedHours: 4,
    introduction: 'Every serious software application stores data reliably in databases. SQL lets you query, join, and aggregate millions of rows declaratively.',
    whatItMeans: 'Relational tables split data cleanly (e.g., Students and Enrollments) linked by Primary and Foreign Keys, then recombine them via JOINs.',
    whyImportant: 'SQL queries (INNER vs LEFT JOIN, GROUP BY, HAVING) appear in nearly every SDE, Data Analyst, and Backend internship interview.',
    prerequisites: ['None — starts from tables and rows'],
    stepByStepInstructions: [
      'Understand Primary Keys (unique row ID) and Foreign Keys (reference to another table).',
      'Use SELECT, WHERE, and ORDER BY to filter and sort records.',
      'Combine related tables with INNER JOIN and LEFT JOIN.',
      'Summarize metrics using COUNT, AVG, GROUP BY, and HAVING.'
    ],
    detailedExplanation: [
      'INNER JOIN returns only rows that match in both tables. LEFT JOIN keeps every row from the left table even when no matching row exists on the right (returning NULL there).',
      'Use WHERE to filter individual rows BEFORE grouping, and HAVING to filter groups AFTER GROUP BY.'
    ],
    simpleExampleTitle: 'Finding Students With Zero Submitted Projects (LEFT JOIN)',
    simpleExampleCode: `SELECT s.name, COUNT(p.id) AS project_count
FROM students s
LEFT JOIN projects p ON p.student_id = s.id
GROUP BY s.id, s.name
HAVING COUNT(p.id) = 0;`,
    simpleExampleWalkthrough: 'LEFT JOIN preserves students who have no rows in projects. GROUP BY aggregates per student, and HAVING filters groups with count 0.',
    realWorldApplications: ['E-commerce order ledgers', 'Analytics & BI dashboards', 'Banking transaction systems'],
    practicalExercise: {
      prompt: 'What is the difference between WHERE and HAVING in a SQL query?',
      starterCode: 'SELECT dept, COUNT(*) FROM emp WHERE ... GROUP BY dept HAVING ...',
      expectedAnswerKeywords: ['before', 'after', 'group', 'aggregate'],
      hint: 'One filters raw rows; the other filters aggregated groups.',
      solutionExplanation: 'WHERE filters rows before GROUP BY runs; HAVING filters aggregated groups after GROUP BY (e.g. HAVING COUNT(*) > 5).'
    },
    dailyLearningTasks: ['Day 1: Write 5 SELECT + JOIN queries on Students/Courses tables', 'Day 2: Practice GROUP BY + HAVING aggregations', 'Day 3: Complete assignment & quiz'],
    assignment: {
      title: 'Internship Tracker Relational Schema',
      instructions: 'Write CREATE TABLE SQL statements for companies, internships, and student_applications with proper foreign keys.',
      deliverableFormat: 'Submit SQL DDL statements and 1 sample JOIN query.'
    },
    miniProject: {
      title: 'University Placement Analytics SQL Workbook',
      objective: 'Write 6 analytical queries computing department placement rate, average package, and top hiring domains.',
      features: ['3-table relational schema', 'LEFT JOIN gap detection', 'GROUP BY + HAVING summaries']
    },
    linkedMockCategory: 'DBMS',
    recommendedNextTopicId: 'dbms-normalization-acid',
    recommendedNextLabel: 'DBMS: Normalization, ACID & Indexing',
    quizPool: [
      { id: 'sql1', question: 'Which JOIN keeps all rows from the left table even if there is no match in the right table?', options: ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'NATURAL JOIN'], correctIndex: 1, explanation: 'LEFT JOIN preserves unmatched left rows with NULLs for right-table columns.', conceptTag: 'Joins' },
      { id: 'sql2', question: 'Which clause filters aggregated groups produced by GROUP BY?', options: ['WHERE', 'ORDER BY', 'HAVING', 'DISTINCT'], correctIndex: 2, explanation: 'HAVING evaluates conditions on group aggregates like COUNT(*) or SUM().', conceptTag: 'Aggregation' },
      { id: 'sql3', question: 'What is the purpose of a Foreign Key constraint?', options: ['Encrypt passwords', 'Enforce referential integrity between two tables', 'Speed up CSS rendering', 'Sort text alphabetically'], correctIndex: 1, explanation: 'Foreign keys ensure child rows reference valid existing parent rows.', conceptTag: 'Keys' },
      { id: 'sql4', question: 'Which statement retrieves unique department names without duplicates?', options: ['SELECT UNIQUE dept', 'SELECT DISTINCT dept', 'SELECT ONLY dept', 'SELECT GROUP dept'], correctIndex: 1, explanation: 'SELECT DISTINCT removes duplicate values from the result column.', conceptTag: 'SQL Basics' }
    ]
  },
  {
    trackId: 'computer-networks',
    trackName: 'Computer Networks',
    category: 'Core CS',
    topicId: 'cn-tcp-http-dns',
    title: 'OSI/TCP-IP, DNS, HTTP/HTTPS & TLS Handshake',
    difficulty: 'Intermediate',
    estimatedHours: 4,
    introduction: 'Whenever you click a link or call an API, packets traverse DNS resolvers, TCP connections, and TLS encryption layers in milliseconds.',
    whatItMeans: 'Networking protocols divide communication into layered responsibilities: DNS resolves names to IPs, TCP guarantees reliable ordered delivery, and TLS encrypts HTTP traffic.',
    whyImportant: 'Core CS placement interviews love asking: "What happens when you type a URL into a browser?" and "TCP vs UDP differences".',
    prerequisites: ['Basic understanding of web browsers and URLs'],
    stepByStepInstructions: [
      'Trace DNS resolution from browser cache -> OS -> Recursive Resolver -> Authoritative Nameserver.',
      'Understand the TCP 3-way handshake (SYN, SYN-ACK, ACK).',
      'Compare TCP (reliable, ordered) vs UDP (low-latency, connectionless).',
      'See how HTTPS adds TLS asymmetric key exchange + symmetric session encryption.'
    ],
    detailedExplanation: [
      'TCP guarantees every byte arrives in order using sequence numbers and acknowledgments—ideal for web pages and APIs. UDP skips handshakes for speed—ideal for video calls and gaming.',
      'HTTP is stateless: each request must carry credentials (cookies or Bearer tokens) so the server identifies the caller.'
    ],
    simpleExampleTitle: 'What Happens When You Open https://careeros.edu',
    simpleExampleCode: `1. DNS Lookup: careeros.edu -> 203.0.113.42
2. TCP 3-Way Handshake: Client SYN -> Server SYN-ACK -> Client ACK
3. TLS Handshake: Verify server certificate & agree on AES session key
4. HTTP Request: GET /dashboard HTTP/1.1 (encrypted over TLS)
5. Server Response: HTTP/1.1 200 OK + HTML/JSON payload`,
    simpleExampleWalkthrough: 'Each layer builds upon the one below it: IP routes packets, TCP ensures reliability, TLS adds privacy, and HTTP carries application data.',
    realWorldApplications: ['API latency debugging & CDN caching', 'Video conferencing protocols (WebRTC over UDP)', 'Zero-trust network security'],
    practicalExercise: {
      prompt: 'Why do live voice/video calls prefer UDP over TCP despite UDP not retransmitting lost packets?',
      starterCode: 'Voice call latency vs reliability trade-off = ?',
      expectedAnswerKeywords: ['latency', 'delay', 'retransmit', 'real-time', 'stall'],
      hint: 'Wait-for-retransmission stalls live audio.',
      solutionExplanation: 'TCP stalls playback waiting to retransmit a lost packet, creating huge latency spikes; in live audio, skipping a tiny glitch keeps conversation real-time.'
    },
    dailyLearningTasks: ['Day 1: Draw the 5-step browser URL lifecycle from memory', 'Day 2: Compare TCP vs UDP across 4 real applications', 'Day 3: Complete assignment & quiz'],
    assignment: {
      title: 'HTTP Status & Latency Diagnostic Note',
      instructions: 'Explain how a CDN + HTTPS keep-alive reduces DNS, TCP, and TLS round-trip overhead for returning users.',
      deliverableFormat: 'Write a concise technical explanation.'
    },
    miniProject: {
      title: 'DNS & HTTP Header Inspector Checklist',
      objective: 'Use browser DevTools Network tab on any webpage to record DNS timing, TLS handshake duration, HTTP status, and Cache-Control headers.',
      features: ['Timing waterfall breakdown', 'Header security audit', 'Compression check']
    },
    linkedMockCategory: 'Computer Networks',
    recommendedNextTopicId: 'os-processes-threads',
    recommendedNextLabel: 'Operating Systems: Processes & Deadlocks',
    quizPool: [
      { id: 'cn1', question: 'What is the correct sequence of the TCP 3-way handshake?', options: ['ACK -> SYN -> FIN', 'SYN -> SYN-ACK -> ACK', 'GET -> POST -> OK', 'DNS -> TLS -> UDP'], correctIndex: 1, explanation: 'Client sends SYN, server replies SYN-ACK, client confirms ACK.', conceptTag: 'TCP' },
      { id: 'cn2', question: 'Which protocol translates domain names like example.com into IP addresses?', options: ['DHCP', 'ARP', 'DNS', 'SMTP'], correctIndex: 2, explanation: 'Domain Name System (DNS) resolves human-readable hostnames to IPs.', conceptTag: 'DNS' },
      { id: 'cn3', question: 'Which port is standard for encrypted HTTPS traffic?', options: ['22', '80', '443', '3306'], correctIndex: 2, explanation: 'HTTPS uses TCP port 443 by default (HTTP uses 80, SSH uses 22).', conceptTag: 'Ports & HTTPS' },
      { id: 'cn4', question: 'Why is HTTP called a stateless protocol?', options: ['It cannot send JSON', 'Each request is independent unless cookies/tokens carry session context', 'It never uses TCP', 'It runs only offline'], correctIndex: 1, explanation: 'HTTP servers do not retain client state between requests by default.', conceptTag: 'HTTP' }
    ]
  },
  {
    trackId: 'operating-systems',
    trackName: 'Operating Systems',
    category: 'Core CS',
    topicId: 'os-processes-threads',
    title: 'Processes, Threads, Scheduling & Deadlocks',
    difficulty: 'Intermediate',
    estimatedHours: 5,
    introduction: 'The Operating System arbitrates CPU cores, RAM, and disk between competing programs safely without letting one app crash another.',
    whatItMeans: 'A Process is an isolated program with its own virtual memory space, whereas Threads are lightweight execution paths sharing memory inside one process.',
    whyImportant: 'OS questions on Process vs Thread, Virtual Memory/Paging, Mutexes, and the 4 Coffman conditions for Deadlock are staples of technical interviews.',
    prerequisites: ['Basic understanding of program execution'],
    stepByStepInstructions: [
      'Contrast Process isolation (separate address space) vs Thread sharing (shared heap, separate stack).',
      'Learn CPU scheduling trade-offs: FCFS, SJF, and Round Robin.',
      'Understand race conditions and how Mutex locks protect shared counters.',
      'Memorize and apply the 4 Deadlock conditions: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait.'
    ],
    detailedExplanation: [
      'Context switching between processes requires flushing/switching virtual memory page tables, making it heavier than switching threads within the same process.',
      'Deadlock occurs when Thread A holds Lock 1 waiting for Lock 2 while Thread B holds Lock 2 waiting for Lock 1. Enforcing a global lock acquisition order breaks Circular Wait.'
    ],
    simpleExampleTitle: 'Breaking Circular Wait to Prevent Deadlock',
    simpleExampleCode: `// Risky: Thread 1 locks(A)->locks(B); Thread 2 locks(B)->locks(A) -> DEADLOCK!
// Safe: Always acquire locks in ascending ID order:
void transfer(Account from, Account to, int amount) {
  Account first = from.id < to.id ? from : to;
  Account second = from.id < to.id ? to : from;
  lock(first); lock(second);
  // safe critical section
  unlock(second); unlock(first);
}`,
    simpleExampleWalkthrough: 'By sorting lock acquisition by account ID, two concurrent transfers can never wait in a cycle.',
    realWorldApplications: ['Multi-threaded web servers', 'Database row-level locking', 'Container isolation & Linux cgroups'],
    practicalExercise: {
      prompt: 'Which of the 4 Deadlock conditions is broken when every thread acquires locks in strictly ascending ID order?',
      starterCode: 'Conditions: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait -> which breaks?',
      expectedAnswerKeywords: ['circular', 'wait'],
      hint: 'Can Thread A wait on B while B waits on A if both follow ascending IDs?',
      solutionExplanation: 'Circular Wait is broken because a cycle of waiting threads cannot exist under a strict global ordering.'
    },
    dailyLearningTasks: ['Day 1: Draw Process vs Thread memory layout diagram', 'Day 2: Simulate Round Robin time-quantum scheduling on 4 jobs', 'Day 3: Complete assignment & quiz'],
    assignment: {
      title: 'Virtual Memory & Page Fault Analysis',
      instructions: 'Explain what virtual memory is, why two processes can both use address 0x1000 safely, and what triggers a page fault.',
      deliverableFormat: 'Write a structured 3-paragraph technical summary.'
    },
    miniProject: {
      title: 'CPU Scheduler Simulator',
      objective: 'Implement FCFS and Round Robin scheduling calculations in Python/JS computing average waiting and turnaround times.',
      features: ['Gantt timeline output', 'Waiting time formula', 'Quantum sensitivity comparison']
    },
    linkedMockCategory: 'Operating Systems',
    recommendedNextTopicId: 'dbms-normalization-acid',
    recommendedNextLabel: 'DBMS: Normalization, Indexing & ACID',
    quizPool: [
      { id: 'os1', question: 'What memory region is shared across threads of the same process?', options: ['Individual thread call stacks', 'CPU registers', 'Process heap and global variables', 'None at all'], correctIndex: 2, explanation: 'Threads share heap/code/data segments while each thread keeps its own stack and registers.', conceptTag: 'Threads' },
      { id: 'os2', question: 'Which CPU scheduling algorithm uses a fixed time quantum to give every ready process fair turns?', options: ['First-Come First-Served', 'Shortest Job First', 'Round Robin', 'LIFO'], correctIndex: 2, explanation: 'Round Robin preempts processes after a fixed time quantum, improving responsiveness.', conceptTag: 'Scheduling' },
      { id: 'os3', question: 'Which is NOT one of the 4 necessary conditions for Deadlock?', options: ['Mutual Exclusion', 'Circular Wait', 'Virtual Paging', 'Hold and Wait'], correctIndex: 2, explanation: 'The 4 Coffman conditions are Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait.', conceptTag: 'Deadlock' },
      { id: 'os4', question: 'What is thrashing in virtual memory?', options: ['Fast SSD caching', 'Excessive page swapping leaving little time for actual CPU execution', 'Deleting unused files', 'Overclocking RAM'], correctIndex: 1, explanation: 'When active working sets exceed physical RAM, constant page faults collapse CPU utilization.', conceptTag: 'Virtual Memory' }
    ]
  },
  {
    trackId: 'dbms',
    trackName: 'DBMS',
    category: 'Core CS',
    topicId: 'dbms-normalization-acid',
    title: 'Normalization (1NF–3NF), Indexing & ACID Transactions',
    difficulty: 'Intermediate',
    estimatedHours: 5,
    introduction: 'Database Management Systems go beyond writing SELECT queries—understanding transactions, B-Tree indexes, and normalization prevents corrupted balances and slow apps.',
    whatItMeans: 'Normalization removes redundant data anomalies; Indexing accelerates lookups via sorted B-Trees; ACID guarantees reliable all-or-nothing transactions.',
    whyImportant: 'Backend and Core CS interviews routinely probe ACID properties, why B-Tree indexes speed up WHERE clauses, and 1NF/2NF/3NF examples.',
    prerequisites: ['Basic SQL tables and primary keys'],
    stepByStepInstructions: [
      'Identify Update, Insertion, and Deletion anomalies caused by unnormalized flat tables.',
      'Apply 1NF (atomic columns), 2NF (no partial dependencies), and 3NF (no transitive dependencies).',
      'Understand how a B-Tree index accelerates reads but adds small write overhead.',
      'Map Atomicity, Consistency, Isolation, Durability to a real bank transfer.'
    ],
    detailedExplanation: [
      'In a bank transfer (debit A, credit B), Atomicity ensures that if the server crashes after debiting A, the debit rolls back completely so money never vanishes.',
      'Creating an index on every column slows down INSERT/UPDATE operations because the database must update every index B-Tree on each write.'
    ],
    simpleExampleTitle: 'ACID Transaction Boundary for Bank Transfer',
    simpleExampleCode: `BEGIN TRANSACTION;
UPDATE accounts SET balance = balance - 500 WHERE id = 101 AND balance >= 500;
UPDATE accounts SET balance = balance + 500 WHERE id = 202;
COMMIT; -- If any step fails, ROLLBACK restores original state`,
    simpleExampleWalkthrough: 'Wrapping both updates in a transaction ensures either both balances update together or neither does.',
    realWorldApplications: ['UPI & credit card ledgers', 'Inventory reservation systems', 'Query performance tuning'],
    practicalExercise: {
      prompt: 'If a StudentCourse table has composite key (StudentID, CourseID) and stores StudentName, which normal form does StudentName violate and why?',
      starterCode: 'Composite Key: (StudentID, CourseID) -> StudentName depends only on StudentID',
      expectedAnswerKeywords: ['2nf', 'second', 'partial'],
      hint: 'StudentName depends on only part of the composite primary key.',
      solutionExplanation: 'It violates 2NF (Second Normal Form) because StudentName has a partial dependency on StudentID alone, not the full composite key.'
    },
    dailyLearningTasks: ['Day 1: Normalize a flat Invoice spreadsheet to 3NF', 'Day 2: Write out all 4 ACID letters with real failure examples', 'Day 3: Complete assignment & quiz'],
    assignment: {
      title: 'Index Trade-Off Evaluation',
      instructions: 'Given a read-heavy UserLookup table vs a write-heavy TelemetryLog table, explain where to add B-Tree indexes and where to avoid them.',
      deliverableFormat: 'Submit index recommendations with rationale.'
    },
    miniProject: {
      title: '3NF University Registration Schema',
      objective: 'Convert an unnormalized student-course-instructor-department sheet into clean 3NF SQL tables with constraints.',
      features: ['Zero duplicate student/instructor data', 'Explicit foreign keys', 'Transaction-safe enrollment query']
    },
    linkedMockCategory: 'DBMS',
    recommendedNextTopicId: 'se-git-testing-sdlc',
    recommendedNextLabel: 'Software Engineering & Testing',
    quizPool: [
      { id: 'db1', question: 'Which ACID property guarantees that committed changes survive a power outage?', options: ['Atomicity', 'Consistency', 'Isolation', 'Durability'], correctIndex: 3, explanation: 'Durability ensures committed transactions persist in non-volatile storage.', conceptTag: 'ACID' },
      { id: 'db2', question: 'What is the main trade-off of adding multiple indexes to a table?', options: ['SELECT queries become slower', 'INSERT/UPDATE/DELETE writes become slower and storage increases', 'Primary keys stop working', 'Joins become impossible'], correctIndex: 1, explanation: 'Every write must also maintain the auxiliary index structures.', conceptTag: 'Indexing' },
      { id: 'db3', question: 'A table in 3NF eliminates which type of dependency?', options: ['All foreign keys', 'Transitive dependencies of non-key attributes on other non-key attributes', 'Primary keys', 'Integer columns'], correctIndex: 1, explanation: '3NF ensures every non-key column depends strictly on the key, the whole key, and nothing but the key.', conceptTag: 'Normalization' }
    ]
  },
  {
    trackId: 'software-engineering',
    trackName: 'Software Engineering',
    category: 'Core CS',
    topicId: 'se-git-testing-sdlc',
    title: 'SDLC, Modular Design, Unit Testing & Code Reviews',
    difficulty: 'Intermediate',
    estimatedHours: 4,
    introduction: 'Writing code that works on your laptop once is easy; writing maintainable, tested software in a team is what Software Engineering teaches.',
    whatItMeans: 'Software Engineering encompasses Agile workflows, clean modular interfaces, automated unit/integration tests, and constructive code reviews.',
    whyImportant: 'Internship interviewers look for students who understand testing pyramids, edge cases, and collaborative engineering practices.',
    prerequisites: ['Experience writing small programs in any language'],
    stepByStepInstructions: [
      'Break large functions into small, single-responsibility modules.',
      'Write unit tests covering normal cases, boundary cases, and invalid inputs.',
      'Use meaningful variable names and guard clauses to reduce deep nesting.',
      'Understand CI/CD: automated lint + test runs on every pull request.'
    ],
    detailedExplanation: [
      'A unit test validates one pure function in isolation in milliseconds. Integration tests verify multiple layers (e.g. API route + SQLite database) work together.',
      'Early returns (guard clauses) flatten nested if-else blocks so teammates can read failure paths immediately.'
    ],
    simpleExampleTitle: 'Guard Clauses & Unit Test Example (JS)',
    simpleExampleCode: `function calculateDiscount(price, percent) {
  if (price < 0 || percent < 0 || percent > 100) {
    throw new Error("Invalid discount parameters");
  }
  return Number((price * (1 - percent / 100)).toFixed(2));
}
// Unit check: calculateDiscount(100, 20) === 80`,
    simpleExampleWalkthrough: 'Input boundaries are checked upfront with an explicit error, making the core calculation one clean readable line.',
    realWorldApplications: ['Production CI/CD pipelines', 'Financial & healthcare software reliability', 'Team pull-request workflows'],
    practicalExercise: {
      prompt: 'List 3 edge-case unit tests you would write for a function divide(a, b).',
      starterCode: 'Test 1: normal case (10, 2) -> 5\nTest 2: ?\nTest 3: ?',
      expectedAnswerKeywords: ['zero', '0', 'negative', 'float'],
      hint: 'Think about division by zero, negative numbers, and zero numerator.',
      solutionExplanation: 'Test b = 0 (throws error), negative numbers (-10, 2 -> -5), and a = 0 (0, 5 -> 0).'
    },
    dailyLearningTasks: ['Day 1: Refactor one nested function using guard clauses', 'Day 2: Write 5 edge-case assertions for an existing project', 'Day 3: Complete assignment & quiz'],
    assignment: {
      title: 'Code Review Checklist Draft',
      instructions: 'Write a 6-point Pull Request review checklist covering correctness, security, edge cases, naming, and tests.',
      deliverableFormat: 'Submit numbered checklist with brief rationale per item.'
    },
    miniProject: {
      title: 'Test-Driven GPA Calculator Module',
      objective: 'Write unit tests first for grade-point conversions, weighted credits, and invalid grade rejection before writing the implementation.',
      features: ['Guard clause validation', '5+ boundary test cases', 'Zero-dependency test runner']
    },
    linkedMockCategory: 'Technical MCQs',
    recommendedNextTopicId: 'git-github-workflow',
    recommendedNextLabel: 'Git & GitHub Team Workflows',
    quizPool: [
      { id: 'se1', question: 'What is the primary goal of unit testing?', options: ['Test entire cloud deployment', 'Verify individual functions/modules in isolation quickly', 'Replace code reviews', 'Style CSS buttons'], correctIndex: 1, explanation: 'Unit tests validate small, isolated behaviors rapidly and catch regressions early.', conceptTag: 'Testing' },
      { id: 'se2', question: 'What is a guard clause?', options: ['A firewall hardware rule', 'An early return handling invalid/edge cases at the top of a function', 'A database password', 'A CSS media query'], correctIndex: 1, explanation: 'Guard clauses exit early on invalid state, keeping the main logic flat and readable.', conceptTag: 'Clean Code' },
      { id: 'se3', question: 'What does CI (Continuous Integration) automatically run on new pull requests?', options: ['Manual user interviews', 'Automated builds, linters, and test suites', 'Hardware upgrades', 'Marketing emails'], correctIndex: 1, explanation: 'CI catches build breaks and failing tests before code merges to main.', conceptTag: 'CI/CD' }
    ]
  },
  {
    trackId: 'artificial-intelligence',
    trackName: 'Artificial Intelligence',
    category: 'Data & AI',
    topicId: 'ai-search-llm-agents',
    title: 'Search Algorithms, Heuristics & Modern LLM Systems',
    difficulty: 'Intermediate',
    estimatedHours: 5,
    introduction: 'Artificial Intelligence spans classic state-space search (BFS, A*) through modern generative language models and structured tool-using systems.',
    whatItMeans: 'AI systems perceive state, evaluate goals using heuristics or learned neural representations, and choose actions under uncertainty.',
    whyImportant: 'AI roles distinguish between prompting wrappers and engineers who understand search trees, embeddings, RAG grounding, and evaluation rubrics.',
    prerequisites: ['Python basics and basic graph/tree intuition'],
    stepByStepInstructions: [
      'Compare uninformed search (BFS/DFS) vs heuristic-guided search (A*).',
      'Understand how vector embeddings map meaning into numeric similarity.',
      'Learn Retrieval-Augmented Generation (RAG) to ground LLM answers in verified documents.',
      'Evaluate AI outputs for hallucination, latency, and schema accuracy.'
    ],
    detailedExplanation: [
      'A* combines actual cost so far g(n) with an admissible heuristic estimate h(n) to find optimal paths faster than Dijkstra.',
      'LLMs predict probable tokens rather than looking up facts. Grounding prompts with retrieved database facts (RAG) drastically reduces fabrication.'
    ],
    simpleExampleTitle: 'Cosine Similarity Intuition for Semantic Retrieval',
    simpleExampleCode: `import math
def cosine_sim(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    norm = math.sqrt(sum(x*x for x in a)) * math.sqrt(sum(y*y for y in b))
    return dot / norm if norm else 0.0`,
    simpleExampleWalkthrough: 'Texts with similar meaning produce vectors pointing in close directions, yielding cosine similarity near 1.0.',
    realWorldApplications: ['Semantic course & document search', 'Autonomous pathfinding & robotics', 'Context-aware career & tutoring copilots'],
    practicalExercise: {
      prompt: 'Why does Retrieval-Augmented Generation (RAG) reduce hallucinations compared to asking a bare LLM?',
      starterCode: 'Bare LLM vs RAG with retrieved verified context = ?',
      expectedAnswerKeywords: ['context', 'source', 'ground', 'fact', 'verified'],
      hint: 'Think about providing real reference facts inside the prompt.',
      solutionExplanation: 'RAG retrieves verified domain documents and supplies them directly as grounding context, so the model synthesizes from real facts rather than guessing from memory.'
    },
    dailyLearningTasks: ['Day 1: Trace BFS vs A* on a 4x4 grid with obstacles', 'Day 2: Write a cosine similarity helper in Python', 'Day 3: Complete assignment & quiz'],
    assignment: {
      title: 'AI Evaluation Rubric Design',
      instructions: 'Design 4 measurable evaluation criteria to grade an AI study tutor response (correctness, grounding, clarity, safety).',
      deliverableFormat: 'Submit rubric criteria and pass/fail examples.'
    },
    miniProject: {
      title: 'A* Campus Pathfinding Visualizer',
      objective: 'Compute the shortest walking route across weighted campus nodes using Manhattan distance heuristic.',
      features: ['Priority queue frontier', 'Heuristic vs Dijkstra node-count comparison', 'Step trace log']
    },
    linkedMockCategory: 'Technical MCQs',
    recommendedNextTopicId: 'ml-supervised-eval',
    recommendedNextLabel: 'Machine Learning: Supervised Models & Metrics',
    quizPool: [
      { id: 'ai1', question: 'In A* search f(n) = g(n) + h(n), what does h(n) represent?', options: ['Exact cost already spent', 'Estimated heuristic cost from node n to goal', 'Total memory used', 'Random noise'], correctIndex: 1, explanation: 'h(n) estimates remaining distance to the target.', conceptTag: 'Search' },
      { id: 'ai2', question: 'What problem does RAG (Retrieval-Augmented Generation) directly address?', options: ['Slow CSS animations', 'Model hallucinations and outdated knowledge by grounding prompts in retrieved data', 'SQL syntax errors', 'Compiler linking'], correctIndex: 1, explanation: 'RAG injects relevant verified documents into model context at query time.', conceptTag: 'LLM Systems' },
      { id: 'ai3', question: 'What does a high cosine similarity (close to 1.0) between two embedding vectors indicate?', options: ['Opposite meanings', 'Strong semantic similarity', 'Unrelated random noise', 'Division by zero'], correctIndex: 1, explanation: 'Vectors pointing in nearly the same direction represent closely related concepts.', conceptTag: 'Embeddings' }
    ]
  },
  {
    trackId: 'machine-learning',
    trackName: 'Machine Learning',
    category: 'Data & AI',
    topicId: 'ml-supervised-eval',
    title: 'Train/Test Splits, Overfitting & Evaluation Metrics',
    difficulty: 'Intermediate',
    estimatedHours: 6,
    introduction: 'Machine Learning discovers predictive patterns from historical data—but without disciplined validation, models memorize noise instead of generalizing.',
    whatItMeans: 'Supervised learning trains models on labeled examples, using separate validation/test splits and metrics like Precision, Recall, and F1 to measure real generalization.',
    whyImportant: 'ML interviews test overfitting vs underfitting, bias-variance trade-off, data leakage, and why Accuracy fails on imbalanced datasets.',
    prerequisites: ['Python basics and high-school algebra/probability'],
    stepByStepInstructions: [
      'Always split data into Training, Validation, and Hold-out Test sets BEFORE scaling or imputing.',
      'Distinguish Regression (continuous numbers -> RMSE/MAE) from Classification (categories -> Precision/Recall/F1).',
      'Diagnose Overfitting (high train accuracy, poor test accuracy) vs Underfitting (both poor).',
      'Apply regularization (L1/L2) or cross-validation to improve generalization.'
    ],
    detailedExplanation: [
      'If 99% of transactions are legitimate and 1% are fraud, a dumb model predicting "Legitimate" every time achieves 99% accuracy while catching 0% of fraud! Recall and F1 expose this trap immediately.',
      'Fitting a scaler on the entire dataset before splitting leaks test distribution statistics into training (data leakage).'
    ],
    simpleExampleTitle: 'Why Accuracy Lies on Imbalanced Data',
    simpleExampleCode: `# 990 non-fraud, 10 fraud cases. Model predicts ALL non-fraud:
accuracy = 990 / 1000  # 99.0% (Misleading!)
recall = 0 / 10        # 0.0%  (Caught zero fraud cases!)`,
    simpleExampleWalkthrough: 'Evaluating Recall alongside Precision reveals immediately that the model missed every positive fraud event.',
    realWorldApplications: ['Credit risk & fraud detection', 'Medical screening triage', 'Recommendation engines'],
    practicalExercise: {
      prompt: 'Your model gets 98% accuracy on training data and 61% accuracy on unseen validation data. What is happening, and name 2 fixes.',
      starterCode: 'Train: 98%, Val: 61% -> Diagnosis & 2 fixes?',
      expectedAnswerKeywords: ['overfit', 'regularization', 'data', 'dropout', 'cross'],
      hint: 'The model memorized training noise.',
      solutionExplanation: 'Overfitting. Fixes include adding more diverse training data, applying L1/L2 regularization or dropout, or reducing model complexity.'
    },
    dailyLearningTasks: ['Day 1: Calculate Precision, Recall, and F1 from a 2x2 confusion matrix', 'Day 2: Spot 3 sources of data leakage', 'Day 3: Complete assignment & quiz'],
    assignment: {
      title: 'Metric Selection Case Study',
      instructions: 'For (a) Cancer Screening and (b) Spam Email Filter, state whether False Positives or False Negatives are worse, and choose Precision vs Recall priority.',
      deliverableFormat: 'Submit structured comparison.'
    },
    miniProject: {
      title: 'Student Dropout Early-Warning Classifier Pipeline',
      objective: 'Outline a leakage-free scikit-learn Pipeline combining StandardScaler, LogisticRegression, and k-fold Cross-Validation.',
      features: ['Zero data leakage pipeline', 'Confusion matrix & F1 report', 'Feature importance inspection']
    },
    linkedMockCategory: 'Technical MCQs',
    recommendedNextTopicId: 'ds-eda-pandas',
    recommendedNextLabel: 'Data Science: EDA, Statistics & Storytelling',
    quizPool: [
      { id: 'ml1', question: 'When is Accuracy a misleading metric?', options: ['When classes are balanced 50/50', 'When the dataset has heavy class imbalance (e.g., 99% vs 1%)', 'When using Python', 'When features are numeric'], correctIndex: 1, explanation: 'Majority-class guessing inflates Accuracy while failing completely on the minority class.', conceptTag: 'Metrics' },
      { id: 'ml2', question: 'What is data leakage?', options: ['Compressing CSV files', 'Information from the test/validation set accidentally influencing training preprocessing', 'Using too many trees', 'Saving weights to disk'], correctIndex: 1, explanation: 'Fitting scalers or imputers before splitting leaks test statistics and inflates validation scores.', conceptTag: 'Validation' },
      { id: 'ml3', question: 'High training error AND high validation error indicates:', options: ['Overfitting', 'Underfitting (high bias)', 'Perfect generalization', 'Data leakage'], correctIndex: 1, explanation: 'The model is too simple to capture underlying patterns even on training data.', conceptTag: 'Bias-Variance' }
    ]
  },
  {
    trackId: 'data-science',
    trackName: 'Data Science',
    category: 'Data & AI',
    topicId: 'ds-eda-pandas',
    title: 'Exploratory Data Analysis, Cleaning & Statistical Thinking',
    difficulty: 'Beginner',
    estimatedHours: 4,
    introduction: 'Data Science turns messy real-world logs and tables into rigorous decisions through cleaning, statistical testing, and clear visual communication.',
    whatItMeans: 'Exploratory Data Analysis (EDA) inspects distributions, missing values, outliers, and correlations before jumping to conclusions or models.',
    whyImportant: 'Data Science and Analyst interviews give take-home datasets where 70% of success lies in spotting dirty data, skewed medians vs means, and correlation vs causation.',
    prerequisites: ['Basic Python and descriptive averages'],
    stepByStepInstructions: [
      'Inspect shape, data types, missing counts, and duplicate rows first.',
      'Prefer Median + IQR over Mean when data has extreme outliers (e.g. salaries).',
      'Check for survivorship bias and confounding variables before claiming causation.',
      'Present insights with clear labeled charts, sample sizes, and uncertainty.'
    ],
    detailedExplanation: [
      'If 9 students earn 40k and 1 CEO earns 10M, the Mean jumps above 1M—misleading everyone! The Median remains 40k, representing the typical person accurately.',
      'Ice cream sales correlate with drowning incidents—not because ice cream causes drowning, but because summer heat drives both (a confounding variable).'
    ],
    simpleExampleTitle: 'Outlier-Aware Cleaning in Python',
    simpleExampleCode: `salaries = [42000, 45000, 48000, 50000, 950000]
mean_sal = sum(salaries) / len(salaries)     # 227,000 (skewed!)
sorted_s = sorted(salaries)
median_sal = sorted_s[len(sorted_s) // 2]    # 48,000 (representative!)`,
    simpleExampleWalkthrough: 'One extreme outlier inflates the mean by nearly 5x, while the median stays anchored at the true middle.',
    realWorldApplications: ['Product A/B testing & funnel conversion', 'Supply chain demand forecasting', 'Campus placement & salary trend analysis'],
    practicalExercise: {
      prompt: 'A user survey shows average website load time is 2.1s, while 95th percentile (p95) is 11.4s. Why is reporting only the average risky?',
      starterCode: 'Mean = 2.1s, p95 = 11.4s -> user experience impact?',
      expectedAnswerKeywords: ['tail', 'outlier', '5%', 'slow', 'hide'],
      hint: '5% of users are waiting over 11 seconds.',
      solutionExplanation: 'The mean hides severe tail latency: 1 in 20 users waits over 11 seconds and likely abandons the app.'
    },
    dailyLearningTasks: ['Day 1: Audit a CSV for nulls, duplicates, and type mismatches', 'Day 2: Compare mean vs median on skewed income data', 'Day 3: Complete assignment & quiz'],
    assignment: {
      title: 'A/B Test Critique Memo',
      instructions: 'Explain why stopping an A/B test early the moment p < 0.05 appears (peeking) invalidates statistical conclusions.',
      deliverableFormat: 'Write a 150-word analysis.'
    },
    miniProject: {
      title: 'Student Study Habit vs Exam Score EDA Report',
      objective: 'Analyze missing values, compute grouped medians, and document 3 actionable non-causal findings from sample student logs.',
      features: ['Missing value audit', 'Outlier-robust summaries', 'Clear takeaway statements']
    },
    linkedMockCategory: 'Quantitative Aptitude',
    recommendedNextTopicId: 'cyber-owasp-auth',
    recommendedNextLabel: 'Cybersecurity: Web Threats & OWASP',
    quizPool: [
      { id: 'ds1', question: 'Which summary statistic is most resistant to extreme outliers?', options: ['Mean', 'Range', 'Median', 'Sum'], correctIndex: 2, explanation: 'The median depends only on middle rank order, ignoring extreme tail values.', conceptTag: 'Statistics' },
      { id: 'ds2', question: 'Two variables move together because a hidden third factor drives both. That third factor is called a:', options: ['Primary Key', 'Confounding variable', 'Hyperparameter', 'Gradient'], correctIndex: 1, explanation: 'Confounders create spurious correlation between two otherwise independent variables.', conceptTag: 'Causation' },
      { id: 'ds3', question: 'What should you inspect FIRST when receiving a new CSV dataset?', options: ['Train a deep neural network', 'Row counts, column types, missing values, and duplicates', 'Delete half the columns', 'Change all numbers to strings'], correctIndex: 1, explanation: 'Initial profiling prevents silent type errors and garbage-in-garbage-out models.', conceptTag: 'Data Cleaning' }
    ]
  },
  {
    trackId: 'cybersecurity',
    trackName: 'Cybersecurity',
    category: 'Cloud & Security',
    topicId: 'cyber-owasp-auth',
    title: 'OWASP Top 10, Password Hashing & Auth Boundaries',
    difficulty: 'Intermediate',
    estimatedHours: 5,
    introduction: 'Every software engineer is responsible for security. Understanding how attackers exploit SQL injection, XSS, and broken access control lets you build safe apps from day one.',
    whatItMeans: 'Application security protects confidentiality, integrity, and availability by validating inputs, hashing secrets, and enforcing server-side authorization checks.',
    whyImportant: 'Security-aware developers stand out immediately in internships, hackathons, and backend interviews.',
    prerequisites: ['Basic web HTTP and SQL awareness'],
    stepByStepInstructions: [
      'Prevent SQL Injection strictly via parameterized queries / prepared statements.',
      'Prevent Cross-Site Scripting (XSS) by escaping output and avoiding raw innerHTML injection.',
      'Hash passwords with salted slow algorithms (Argon2, bcrypt, scrypt)—never plain SHA-256 or plaintext.',
      'Enforce authorization (IDOR checks) on the server: verify req.user.id owns the requested record.'
    ],
    detailedExplanation: [
      'IDOR (Insecure Direct Object Reference) happens when /api/orders/105 returns Order 105 without checking whether the logged-in user actually owns Order 105.',
      'Salting adds unique random bytes per user before hashing, defeating rainbow-table attacks even if two users share the same password.'
    ],
    simpleExampleTitle: 'Preventing IDOR in an Express Endpoint',
    simpleExampleCode: `app.get('/api/projects/:id', requireAuth, (req, res) => {
  // Always include AND user_id = ? in the query!
  const row = db.prepare('SELECT * FROM projects WHERE id = ? AND user_id = ?')
    .get(Number(req.params.id), req.user.id);
  if (!row) return res.status(404).json({ error: 'Project not found' });
  res.json(row);
});`,
    simpleExampleWalkthrough: 'Scoping the SQL WHERE clause by req.user.id guarantees no user can read another student’s private project by changing the URL ID.',
    realWorldApplications: ['Fintech authentication systems', 'Secure API gateways', 'Bug bounty & penetration testing'],
    practicalExercise: {
      prompt: 'Why is salted scrypt/bcrypt vastly safer for storing user passwords than fast SHA-256?',
      starterCode: 'SHA-256 vs salted scrypt/bcrypt -> attacker GPU speed?',
      expectedAnswerKeywords: ['slow', 'salt', 'brute', 'rainbow'],
      hint: 'GPUs can compute billions of SHA-256 hashes per second.',
      solutionExplanation: 'scrypt/bcrypt are deliberately memory/CPU slow and salted per user, making brute-force and rainbow-table cracking orders of magnitude harder.'
    },
    dailyLearningTasks: ['Day 1: Spot SQLi and XSS flaws in 3 sample snippets', 'Day 2: Trace an IDOR vulnerability and write the ownership fix', 'Day 3: Complete assignment & quiz'],
    assignment: {
      title: 'Mini Threat Model for a Student Portal',
      instructions: 'Identify 3 trust boundaries (Login, Profile Edit, File Link) and write one concrete mitigation for each.',
      deliverableFormat: 'Submit structured threat table.'
    },
    miniProject: {
      title: 'Security Audit Checklist Runner',
      objective: 'Build a small script or checklist auditing HTTP headers, secret exposure, and parameterized query usage in sample projects.',
      features: ['OWASP Top 10 mapping', 'Severity rating', 'Remediation notes']
    },
    linkedMockCategory: 'Technical MCQs',
    recommendedNextTopicId: 'cloud-containers-deploy',
    recommendedNextLabel: 'Cloud Computing: Deployment & Scaling',
    quizPool: [
      { id: 'sec1', question: 'What vulnerability allows an attacker to view another user’s record simply by changing ?id=10 to ?id=11?', options: ['Buffer Overflow', 'IDOR (Broken Object Level Authorization)', 'DNS Spoofing', 'ARP Poisoning'], correctIndex: 1, explanation: 'Insecure Direct Object Reference occurs when servers omit ownership checks.', conceptTag: 'Access Control' },
      { id: 'sec2', question: 'What is the most reliable defense against SQL Injection?', options: ['Hiding the form with CSS', 'Parameterized queries / prepared statements', 'Renaming columns', 'Client-side alerts'], correctIndex: 1, explanation: 'Prepared statements separate SQL syntax from bound parameter values.', conceptTag: 'SQL Injection' },
      { id: 'sec3', question: 'Why should API keys never be placed inside frontend React components?', options: ['React cannot read strings', 'Browser code and network bundles are visible to anyone inspecting DevTools', 'CSS overrides keys', 'It slows down rendering'], correctIndex: 1, explanation: 'Any code shipped to the browser is public; private secrets belong strictly on the server.', conceptTag: 'Secrets' }
    ]
  },
  {
    trackId: 'cloud-computing',
    trackName: 'Cloud Computing',
    category: 'Cloud & Security',
    topicId: 'cloud-containers-deploy',
    title: 'Linux, Containers, Cloud Regions & Deployment Basics',
    difficulty: 'Intermediate',
    estimatedHours: 4,
    introduction: 'Modern software runs on cloud virtual machines, managed containers, and serverless platforms rather than physical racks under a desk.',
    whatItMeans: 'Cloud computing provisions on-demand compute, storage, and networking over APIs, using containers (Docker) to package code identically across laptops and cloud servers.',
    whyImportant: 'Cloud & DevOps internships expect familiarity with environment variables, Dockerfiles, health checks, and horizontal vs vertical scaling.',
    prerequisites: ['Basic command line and web server familiarity'],
    stepByStepInstructions: [
      'Understand IaaS (VMs) vs PaaS (App Engine / Cloud Run) vs SaaS.',
      'Package runtime dependencies cleanly using a Dockerfile and .env configuration.',
      'Compare Vertical Scaling (bigger machine) vs Horizontal Scaling (more stateless replicas behind a load balancer).',
      'Implement /health endpoints and structured logs for production monitoring.'
    ],
    detailedExplanation: [
      'Horizontal scaling requires your web server to stay stateless—if sessions or uploaded files live only in one container’s RAM, the load balancer routing request #2 to another container breaks the user session.',
      'Environment variables decouple code from environment secrets so the exact same container image runs safely in staging and production.'
    ],
    simpleExampleTitle: 'Minimal Production Node Container Blueprint',
    simpleExampleCode: `FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
EXPOSE 3000
CMD ["npm", "start"]`,
    simpleExampleWalkthrough: 'Copying package.json before source files leverages Docker layer caching, speeding up rebuilds whenever dependencies stay unchanged.',
    realWorldApplications: ['Auto-scaling web APIs on Cloud Run / AWS ECS', 'Multi-region disaster recovery', 'CI/CD artifact pipelines'],
    practicalExercise: {
      prompt: 'Why must horizontally scaled web servers store user uploads in object storage (like S3/GCS) instead of local container disk?',
      starterCode: '3 server replicas behind Load Balancer -> local disk problem?',
      expectedAnswerKeywords: ['ephemeral', 'shared', 'other', 'lost', 'replica'],
      hint: 'Container disks are isolated and disappear when containers restart.',
      solutionExplanation: 'Each replica has a separate ephemeral disk; files saved on Replica A cannot be read by Replica B and vanish on redeployment.'
    },
    dailyLearningTasks: ['Day 1: Diagram Load Balancer -> Stateless App Replicas -> Managed DB', 'Day 2: Write a clean .env.example config checklist', 'Day 3: Complete assignment & quiz'],
    assignment: {
      title: '12-Factor Deployment Readiness Audit',
      instructions: 'Check how config, backing services, and stateless processes apply to a student web app before deploying to the cloud.',
      deliverableFormat: 'Submit 4-point deployment readiness plan.'
    },
    miniProject: {
      title: 'Multi-Stage Dockerfile & Healthcheck Spec',
      objective: 'Draft a production build configuration separating TypeScript build artifacts from runtime dependencies.',
      features: ['Lean runtime image', 'Port 3000 health endpoint', 'Zero baked-in secrets']
    },
    linkedMockCategory: 'Technical MCQs',
    recommendedNextTopicId: 'git-github-workflow',
    recommendedNextLabel: 'Git & GitHub Team Workflows',
    quizPool: [
      { id: 'cld1', question: 'What is the difference between vertical and horizontal scaling?', options: ['Vertical adds more servers; horizontal adds more RAM', 'Vertical upgrades a single machine’s CPU/RAM; horizontal adds more instances behind a load balancer', 'They are identical', 'Horizontal only works for SQLite'], correctIndex: 1, explanation: 'Vertical scales up hardware; horizontal scales out across multiple instances.', conceptTag: 'Scaling' },
      { id: 'cld2', question: 'Why does Docker copy package.json before copying the full source directory?', options: ['To hide secrets', 'To cache npm install layers unless dependencies actually change', 'Because COPY fails otherwise', 'To delete node_modules'], correctIndex: 1, explanation: 'Docker caches unchanged layers, skipping slow dependency installs on code-only edits.', conceptTag: 'Containers' },
      { id: 'cld3', question: 'Why should configuration secrets be passed via environment variables instead of committed files?', options: ['Faster loops', 'Keeps credentials out of Git history and lets the same image run across environments', 'JSON cannot hold strings', 'Browsers require .env files'], correctIndex: 1, explanation: 'Separating config from code prevents leaked credentials and eases staging/prod parity.', conceptTag: 'Cloud Config' }
    ]
  },
  {
    trackId: 'git-github',
    trackName: 'Git & GitHub',
    category: 'Core CS',
    topicId: 'git-github-workflow',
    title: 'Branching, Pull Requests, Merge Conflicts & README Craft',
    difficulty: 'Beginner',
    estimatedHours: 3,
    introduction: 'Git is the universal time machine and collaboration backbone of software engineering. A clean GitHub profile often acts as your second resume.',
    whatItMeans: 'Git tracks snapshots of your code locally via commits and branches, while GitHub hosts remote repositories for Pull Requests, issue tracking, and portfolio proof.',
    whyImportant: 'Recruiters and engineering managers check GitHub commit clarity, README documentation, and branch hygiene before technical rounds.',
    prerequisites: ['None — beginner friendly'],
    stepByStepInstructions: [
      'Initialize a repo, stage changes (git add), and commit small logical units with clear messages.',
      'Never code directly on main for team projects—create feature branches (git checkout -b feat/login).',
      'Open Pull Requests on GitHub explaining WHAT changed and HOW it was tested.',
      'Resolve merge conflicts calmly by inspecting <<<<<<< HEAD markers and keeping valid combined code.'
    ],
    detailedExplanation: [
      'A great README answers four questions in 30 seconds: What problem does this solve? What does it look like? What stack powers it? How do I run it locally?',
      'Always keep a .gitignore excluding node_modules/, .env, and build folders so repositories stay clean and leak-free.'
    ],
    simpleExampleTitle: 'Clean Feature Branch Workflow',
    simpleExampleCode: `git checkout -b feat/skill-gap-chart
# make focused edits & test
git status
git add src/components/SkillChart.tsx
git commit -m "Add before/after skill gap comparison chart"
git push -u origin feat/skill-gap-chart`,
    simpleExampleWalkthrough: 'Creating a dedicated branch isolates your work-in-progress so main stays stable and reviewable via Pull Request.',
    realWorldApplications: ['Open-source contributions (GSoC, Hacktoberfest)', 'Team hackathon collaboration', 'Engineering internship onboarding'],
    practicalExercise: {
      prompt: 'Name 2 files or folders that MUST always be listed inside .gitignore in a Node/Python project and why.',
      starterCode: '.gitignore entries:\n1. ?\n2. ?',
      expectedAnswerKeywords: ['.env', 'node_modules', 'venv', 'secret'],
      hint: 'Think about private API secrets and huge auto-installed package folders.',
      solutionExplanation: '.env (prevents leaking API keys/secrets) and node_modules/ or venv/ (huge generated dependencies reproducible from package.json/requirements.txt).'
    },
    dailyLearningTasks: ['Day 1: Practice git status, branch, commit, and diff', 'Day 2: Write a complete README template for your top project', 'Day 3: Complete assignment & quiz'],
    assignment: {
      title: 'Project README & Architecture Documentation',
      instructions: 'Draft a professional GitHub README containing Overview, Problem Statement, Tech Stack, Setup Commands, and Future Improvements for one project.',
      deliverableFormat: 'Submit Markdown README draft.'
    },
    miniProject: {
      title: 'Portfolio GitHub Profile Audit',
      objective: 'Pin your top 3 repositories, add clear descriptions, .gitignore files, and reproducible setup instructions.',
      features: ['Clean commit messages', 'Structured READMEs', 'Zero committed secrets']
    },
    linkedMockCategory: 'Technical MCQs',
    recommendedNextTopicId: 'aptitude-quant-logic',
    recommendedNextLabel: 'Aptitude & Logical Reasoning',
    quizPool: [
      { id: 'git1', question: 'What does git checkout -b feat/auth do?', options: ['Deletes the auth branch', 'Creates and switches to a new branch named feat/auth', 'Pushes code to GitHub', 'Resets all commits'], correctIndex: 1, explanation: 'checkout -b creates a new branch from current HEAD and switches to it.', conceptTag: 'Branching' },
      { id: 'git2', question: 'Why should .env never be committed to a public GitHub repo?', options: ['Git cannot read dots', 'It exposes private API keys and passwords permanently in commit history', 'It breaks CSS', 'GitHub rejects text files'], correctIndex: 1, explanation: 'Even deleted commits stay in Git history; secrets belong in .gitignore and environment panels.', conceptTag: 'Git Security' },
      { id: 'git3', question: 'What is the purpose of a Pull Request (PR)?', options: ['Download faster', 'Propose, review, and test branch changes before merging into main', 'Delete old repositories', 'Format code automatically'], correctIndex: 1, explanation: 'PRs enable peer code review and CI verification before merging.', conceptTag: 'Collaboration' }
    ]
  },
  {
    trackId: 'aptitude-reasoning',
    trackName: 'Aptitude & Logical Reasoning',
    category: 'Career & Aptitude',
    topicId: 'aptitude-quant-logic',
    title: 'Percentages, Ratios, Time-Speed-Work & Syllogisms',
    difficulty: 'Beginner',
    estimatedHours: 5,
    introduction: 'Nearly every campus placement drive begins with a timed Quantitative Aptitude and Logical Reasoning screening round—even for strong coders.',
    whatItMeans: 'Aptitude tests measure speed, accuracy, percentage mental math, probability, and structured deductive logic under strict time limits.',
    whyImportant: 'Clearing the Day-1 online assessment round is the mandatory gate before reaching technical and HR interviews.',
    prerequisites: ['Basic arithmetic'],
    stepByStepInstructions: [
      'Memorize fraction-to-percentage shortcuts (1/8 = 12.5%, 1/6 = 16.67%, 1/3 = 33.33%).',
      'Model Time & Work using total-work LCM units instead of messy fractions.',
      'Draw quick Venn diagrams for Syllogism questions rather than guessing intuitively.',
      'Skip 3-minute traps early; lock in easy 30-second questions first.'
    ],
    detailedExplanation: [
      'Suppose A finishes a task in 10 days and B in 15 days. Take LCM(10, 15) = 30 units of work. A does 3 units/day, B does 2 units/day. Together: 5 units/day -> 30 / 5 = 6 days!',
      'Successive percentage change of +a% and -a% always produces a net decrease of (a^2 / 100)%.'
    ],
    simpleExampleTitle: 'Successive Percentage Trap Shortcut',
    simpleExampleCode: `Price increases by 20%, then decreases by 20%.
Naive guess: 0% change (WRONG!)
True net change: -(20 * 20) / 100 = -4% net decrease.
Proof: 100 -> 120 -> 120 * 0.8 = 96.`,
    simpleExampleWalkthrough: 'Applying percentage decreases on the new larger base reduces the value further than the initial gain.',
    realWorldApplications: ['Campus placement screening rounds', 'Product analytics & business case estimation', 'GRE/GATE quantitative sections'],
    practicalExercise: {
      prompt: 'Pipe A fills a tank in 12 hours and Pipe B fills it in 24 hours. Using the LCM unit method, how many hours do both take together?',
      starterCode: 'Total work = LCM(12, 24) = 24 units -> A rate + B rate = ?',
      expectedAnswerKeywords: ['8', '8 hours'],
      hint: 'A = 2 units/hr, B = 1 unit/hr.',
      solutionExplanation: '24 units / (2 + 1 units/hr) = 8 hours.'
    },
    dailyLearningTasks: ['Day 1: Solve 10 LCM Time & Work problems', 'Day 2: Practice 10 Syllogism & Seating Arrangement puzzles', 'Day 3: Take a timed Aptitude Mock Test'],
    assignment: {
      title: 'Speed Math & Logic Drill Log',
      instructions: 'Solve 5 percentage/ratio problems and note which took >60 seconds along with the shortcut method.',
      deliverableFormat: 'Submit solutions with shortcut notes.'
    },
    miniProject: {
      title: 'Personal Placement Speed Formula Sheet',
      objective: 'Compile a 1-page reference sheet covering Percentages, Profit/Loss, Time-Speed-Distance, Permutations, and Probability.',
      features: ['Fraction-percent table', 'LCM work template', 'Common trap warnings']
    },
    linkedMockCategory: 'Quantitative Aptitude',
    recommendedNextTopicId: 'comm-interview-star',
    recommendedNextLabel: 'Communication & Soft Skills',
    quizPool: [
      { id: 'apt1', question: 'A price increases by 10% and then decreases by 10%. What is the net change?', options: ['0%', '+1%', '-1%', '-2%'], correctIndex: 2, explanation: '100 -> 110 -> 99, a net 1% decrease.', conceptTag: 'Percentages' },
      { id: 'apt2', question: 'A completes work in 6 days, B in 12 days. Together they finish in:', options: ['9 days', '4 days', '3 days', '5 days'], correctIndex: 1, explanation: 'LCM=12 units. A=2/day, B=1/day. 12 / 3 = 4 days.', conceptTag: 'Time & Work' },
      { id: 'apt3', question: 'A train 150m long passes a pole in 10 seconds. Its speed in km/h is:', options: ['15 km/h', '54 km/h', '45 km/h', '36 km/h'], correctIndex: 1, explanation: '150/10 = 15 m/s. Multiply by 18/5 -> 54 km/h.', conceptTag: 'Speed & Distance' }
    ]
  },
  {
    trackId: 'communication-soft-skills',
    trackName: 'Communication & Soft Skills',
    category: 'Career & Aptitude',
    topicId: 'comm-interview-star',
    title: 'STAR Storytelling, Active Listening & Interview Clarity',
    difficulty: 'Beginner',
    estimatedHours: 3,
    introduction: 'Strong technical talent often gets rejected when candidates cannot clearly explain their projects, collaborate in groups, or structure behavioral answers.',
    whatItMeans: 'Structured communication turns rambling stories into crisp Situation-Task-Action-Result (STAR) narratives and concise 60-second self-introductions.',
    whyImportant: 'HR rounds, Group Discussions, and Manager interviews explicitly evaluate clarity, ownership, conflict resolution, and coachability.',
    prerequisites: ['None — practical for every academic year'],
    stepByStepInstructions: [
      'Prepare a 60-second "Tell me about yourself" pitch: Present role/degree -> Key project proof -> Target goal.',
      'Frame every project/teamwork answer using STAR: Situation (10%), Task (10%), Action (60% — what YOU built), Result (20% — measurable impact).',
      'Practice active listening in Group Discussions: acknowledge another speaker before adding a structured point.',
      'Write concise, polite cold emails and post-interview follow-ups.'
    ],
    detailedExplanation: [
      'Most students spend 70% of their answer describing background story and only 10% on what they personally implemented. Interviewers hire for the Action and Result.',
      'Saying "I don’t know yet, here is how I would verify it" beats bluffing every single time in technical interviews.'
    ],
    simpleExampleTitle: 'STAR Answer Transformation',
    simpleExampleCode: `Weak: "We made a web app in a hackathon and it went well."
Strong (STAR):
- Situation: 48-hour campus hackathon with 4 teammates.
- Task: I owned the backend SQLite booking API and overlap validation.
- Action: Designed 3 relational tables, added transaction checks, and wrote 8 test cases.
- Result: Zero double-bookings during live judging; placed Top 5 out of 60 teams.`,
    simpleExampleWalkthrough: 'Notice how concrete ownership ("I owned... Designed...") and measurable outcome replace vague "we" generalizations.',
    realWorldApplications: ['Internship & HR interviews', 'Group Discussions', 'Technical demos & client calls'],
    practicalExercise: {
      prompt: 'In the STAR framework, which component should take roughly 60% of your speaking time and why?',
      starterCode: 'S / T / A / R -> focus area?',
      expectedAnswerKeywords: ['action', 'you', 'did', 'built'],
      hint: 'Interviewers want to know what YOU specifically executed.',
      solutionExplanation: 'Action—because interviewers evaluate your individual engineering decisions, initiative, and problem-solving process.'
    },
    dailyLearningTasks: ['Day 1: Record and refine a 60-second self-introduction', 'Day 2: Write 2 STAR stories for your top projects/challenges', 'Day 3: Complete assignment & quiz'],
    assignment: {
      title: 'Two STAR Behavioral Answers',
      instructions: 'Draft one STAR story about a technical bug/challenge you solved and one about a team disagreement or deadline pressure.',
      deliverableFormat: 'Submit both structured STAR drafts.'
    },
    miniProject: {
      title: 'Cold Internship Outreach Email & Pitch Pack',
      objective: 'Create a reusable 120-word internship outreach email plus a 60-second project pitch script.',
      features: ['Specific subject line', 'Proof-backed 2-sentence pitch', 'Polite call to action']
    },
    linkedMockCategory: 'Verbal Ability',
    recommendedNextTopicId: 'dsa-arrays-hashing',
    recommendedNextLabel: 'DSA: Arrays, Hashing & Big-O',
    quizPool: [
      { id: 'com1', question: 'What does STAR stand for in behavioral interviews?', options: ['Skill, Tech, Aptitude, Resume', 'Situation, Task, Action, Result', 'Study, Test, Apply, Repeat', 'Start, Think, Act, Review'], correctIndex: 1, explanation: 'STAR structures behavioral stories clearly with emphasis on your Action and Result.', conceptTag: 'Behavioral Prep' },
      { id: 'com2', question: 'How should you respond if an interviewer asks a technical detail you genuinely do not know?', options: ['Invent a confident guess', 'State honestly what you know, where the gap is, and how you would reason/verify it', 'Change the topic abruptly', 'Remain silent'], correctIndex: 1, explanation: 'Intellectual honesty plus structured problem-solving builds far more trust than bluffing.', conceptTag: 'Interview Integrity' },
      { id: 'com3', question: 'In a Group Discussion, what demonstrates strong leadership?', options: ['Interrupting loudly to dominate airtime', 'Synthesizing points, inviting quieter peers, and keeping discussion on-topic', 'Repeating the first speaker word-for-word', 'Staying completely silent'], correctIndex: 1, explanation: 'Constructive facilitation and structured synthesis score highest in GD evaluations.', conceptTag: 'Group Discussion' }
    ]
  }
];
