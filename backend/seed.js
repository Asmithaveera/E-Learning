import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.js";
import Course from "./models/Course.js";
import bcrypt from "bcryptjs";

dotenv.config();

const seedUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log("Connected to MongoDB");

    // Delete existing users to ensure fresh seeding
    await User.deleteMany({ email: { $in: ["admin@elearn.com", "student@elearn.com"] } });
    console.log("Existing users deleted");

    // Create admin user
    const adminHashedPassword = await bcrypt.hash("admin123", 10);
    await User.create({
      name: "Admin User",
      email: "admin@elearn.com",
      password: adminHashedPassword,
      role: "admin",
    });
    console.log("Admin user created");

    // Create student user
    const studentHashedPassword = await bcrypt.hash("student123", 10);
    await User.create({
      name: "Student User",
      email: "student@elearn.com",
      password: studentHashedPassword,
      role: "student",
    });
    console.log("Student user created");

    // Seed courses with reading lessons
    const existingCourses = await Course.find();
    if (existingCourses.length === 0) {
      const courses = [
        {
          title: "Introduction to Web Development",
          description: "Learn the basics of HTML, CSS, and JavaScript to build your first website.",
          imageUrl: "https://via.placeholder.com/400x200?text=Web+Development",
          price: Math.floor(Math.random() * 100) + 10,
          rating: 4.5,
          instructor: "John Doe",
          category: "Programming",
          duration: "5 hours",
          lessons: [
            {
              title: "What is Web Development?",
              content: "Web development is the process of creating websites and web applications. It involves a combination of programming languages, frameworks, and tools to build interactive and dynamic experiences on the internet.\n\nKey components include:\n- Frontend: What users see and interact with (HTML, CSS, JS)\n- Backend: Server-side logic and databases\n- Full-stack: Both frontend and backend\n\nIn this course, we'll focus on frontend development fundamentals."
            },
            {
              title: "HTML Basics",
              content: "HTML (HyperText Markup Language) is the standard markup language for creating web pages. It provides the structure and content of a webpage.\n\nBasic HTML elements:\n- <html>: Root element\n- <head>: Contains meta information\n- <body>: Contains the visible content\n- <h1> to <h6>: Headings\n- <p>: Paragraphs\n- <a>: Links\n- <img>: Images\n\nExample:\n<html>\n<head>\n<title>My First Page</title>\n</head>\n<body>\n<h1>Hello World!</h1>\n<p>This is my first webpage.</p>\n</body>\n</html>"
            },
            {
              title: "CSS Fundamentals",
              content: "CSS (Cascading Style Sheets) is used to describe the presentation of a document written in HTML. It controls the layout, colors, fonts, and overall appearance.\n\nWays to add CSS:\n1. Inline: Using the style attribute\n2. Internal: Using <style> tags in <head>\n3. External: Linking to a .css file\n\nBasic properties:\n- color: Text color\n- background-color: Background color\n- font-size: Text size\n- margin: Space outside elements\n- padding: Space inside elements\n\nSelectors:\n- Element selectors: p, h1, div\n- Class selectors: .classname\n- ID selectors: #idname"
            },
            {
              title: "JavaScript Introduction",
              content: "JavaScript is a programming language that enables interactive web pages. It runs in the browser and can manipulate HTML and CSS.\n\nBasic concepts:\n- Variables: var, let, const\n- Data types: string, number, boolean, object, array\n- Functions: Reusable blocks of code\n- Events: User interactions like clicks, hovers\n\nExample:\nfunction greet(name) {\n  return 'Hello, ' + name + '!';\n}\n\nconsole.log(greet('World')); // Output: Hello, World!"
            }
          ]
        },
        {
          title: "Data Structures and Algorithms",
          description: "Master the fundamentals of data structures and algorithms for efficient programming.",
          imageUrl: "https://via.placeholder.com/400x200?text=Data+Structures",
          price: Math.floor(Math.random() * 100) + 10,
          rating: 4.8,
          instructor: "Jane Smith",
          category: "Computer Science",
          duration: "8 hours",
          lessons: [
            {
              title: "Introduction to Data Structures",
              content: "Data structures are ways of organizing and storing data so that it can be accessed and modified efficiently. They are fundamental to computer science and programming.\n\nCommon data structures:\n- Arrays: Fixed-size, contiguous memory\n- Linked Lists: Dynamic, node-based\n- Stacks: LIFO (Last In, First Out)\n- Queues: FIFO (First In, First Out)\n- Trees: Hierarchical structure\n- Graphs: Nodes connected by edges\n\nChoosing the right data structure depends on the specific use case and operations needed."
            },
            {
              title: "Arrays and Strings",
              content: "Arrays are the most basic data structure, storing elements of the same type in contiguous memory locations.\n\nOperations:\n- Access: O(1) time\n- Search: O(n) time (linear search)\n- Insert/Delete: O(n) time (shifting elements)\n\nStrings are sequences of characters, often implemented as arrays of characters.\n\nCommon string operations:\n- Length: Getting the number of characters\n- Concatenation: Joining strings\n- Substring: Extracting part of a string\n- Search: Finding patterns within strings\n\nIn many languages, strings are immutable, meaning they cannot be changed after creation."
            },
            {
              title: "Linked Lists",
              content: "A linked list is a linear data structure where each element (node) contains data and a reference to the next node.\n\nTypes:\n- Singly Linked List: Each node points to the next\n- Doubly Linked List: Each node points to both next and previous\n- Circular Linked List: Last node points back to first\n\nAdvantages:\n- Dynamic size\n- Easy insertion/deletion (O(1) if position known)\n\nDisadvantages:\n- No random access (O(n) to reach nth element)\n- Extra memory for pointers\n\nUse cases: Implementing stacks, queues, and when frequent insertions/deletions are needed."
            },
            {
              title: "Stacks and Queues",
              content: "Stacks and queues are abstract data types based on the order of operations.\n\nStack (LIFO):\n- Push: Add element to top\n- Pop: Remove element from top\n- Peek: View top element\n\nApplications:\n- Function call stack\n- Undo operations\n- Expression evaluation\n\nQueue (FIFO):\n- Enqueue: Add element to rear\n- Dequeue: Remove element from front\n- Front: View front element\n\nApplications:\n- Job scheduling\n- Breadth-first search\n- Print queues\n\nBoth can be implemented using arrays or linked lists."
            }
          ]
        },
        {
          title: "Machine Learning Basics",
          description: "Explore the fundamentals of machine learning and its applications.",
          imageUrl: "https://via.placeholder.com/400x200?text=Machine+Learning",
          price: Math.floor(Math.random() * 100) + 10,
          rating: 4.6,
          instructor: "Dr. Alice Johnson",
          category: "AI/ML",
          duration: "6 hours",
          lessons: [
            {
              title: "What is Machine Learning?",
              content: "Machine Learning is a subset of artificial intelligence that enables computers to learn and make decisions without being explicitly programmed.\n\nTypes of ML:\n- Supervised Learning: Learning from labeled data\n- Unsupervised Learning: Finding patterns in unlabeled data\n- Reinforcement Learning: Learning through trial and error\n\nKey concepts:\n- Training data: Data used to train the model\n- Validation data: Data used to tune hyperparameters\n- Test data: Data used to evaluate final performance\n- Overfitting: Model performs well on training data but poorly on new data\n- Underfitting: Model performs poorly on both training and new data"
            },
            {
              title: "Linear Regression",
              content: "Linear regression is a supervised learning algorithm used to predict continuous values based on input features.\n\nThe model:\nh(x) = θ₀ + θ₁x₁ + θ₂x₂ + ... + θₙxₙ\n\nWhere:\n- h(x) is the predicted value\n- θ are the parameters (weights)\n- x are the input features\n\nCost function (Mean Squared Error):\nJ(θ) = (1/2m) Σ (h(x^(i)) - y^(i))²\n\nOptimization: Gradient Descent\nθ := θ - α ∂J/∂θ\n\nAssumptions:\n- Linearity: Relationship between features and target is linear\n- Independence: Observations are independent\n- Homoscedasticity: Constant variance of errors\n- No multicollinearity: Features are not highly correlated"
            },
            {
              title: "Classification Algorithms",
              content: "Classification is a supervised learning task where the goal is to predict categorical labels.\n\nCommon algorithms:\n- Logistic Regression: For binary classification\n- Decision Trees: Tree-based model\n- Random Forest: Ensemble of decision trees\n- Support Vector Machines: Finds optimal hyperplane\n- Neural Networks: Complex non-linear models\n\nEvaluation metrics:\n- Accuracy: (TP + TN) / (TP + TN + FP + FN)\n- Precision: TP / (TP + FP)\n- Recall: TP / (TP + FN)\n- F1-Score: 2 * Precision * Recall / (Precision + Recall)\n\nConfusion Matrix:\nPredicted: Positive | Negative\nActual: Positive    | TP      | FN\n        Negative    | FP      | TN"
            },
            {
              title: "Model Evaluation and Validation",
              content: "Proper evaluation is crucial to ensure your model generalizes well to unseen data.\n\nTechniques:\n- Train/Validation/Test Split: 60/20/20 or 70/15/15\n- Cross-Validation: K-fold CV, Leave-One-Out CV\n- Bootstrap: Sampling with replacement\n\nOverfitting prevention:\n- Regularization: L1 (Lasso), L2 (Ridge)\n- Early stopping: Stop training when validation error increases\n- Dropout: Randomly drop neurons during training\n- Data augmentation: Artificially increase dataset size\n\nBias-Variance Tradeoff:\n- High bias: Underfitting, high training error\n- High variance: Overfitting, low training error but high validation error\n- Goal: Balance bias and variance for optimal performance"
            }
          ]
        },
        {
          title: "MERN Stack Development",
          description: "Master full-stack web development with MongoDB, Express.js, React, and Node.js.",
          imageUrl: "https://via.placeholder.com/400x200?text=MERN+Stack",
          price: Math.floor(Math.random() * 100) + 10,
          rating: 4.9,
          instructor: "Sarah Chen",
          category: "Full-Stack Development",
          duration: "12 hours",
          lessons: [
            {
              title: "Introduction to MERN Stack",
              content: "The MERN stack is a powerful combination of technologies for building modern web applications:\n\n- MongoDB: NoSQL database for flexible data storage\n- Express.js: Web application framework for Node.js\n- React: Frontend library for building user interfaces\n- Node.js: JavaScript runtime for server-side development\n\nBenefits:\n- Single language (JavaScript) across the stack\n- Fast development with reusable components\n- Scalable and flexible architecture\n- Large community and ecosystem\n\nIn this course, we'll build a complete e-commerce application from scratch."
            },
            {
              title: "Backend with Node.js and Express",
              content: "Setting up the backend foundation:\n\n1. Initialize Node.js project\n   npm init -y\n\n2. Install dependencies\n   npm install express mongoose dotenv bcryptjs jsonwebtoken cors\n\n3. Create server.js\n   const express = require('express');\n   const app = express();\n   app.use(express.json());\n   app.listen(5000, () => console.log('Server running'));\n\n4. Connect to MongoDB\n   const mongoose = require('mongoose');\n   mongoose.connect(process.env.MONGO_URI);\n\n5. Create API routes\n   app.get('/api/products', async (req, res) => {\n     const products = await Product.find();\n     res.json(products);\n   });"
            },
            {
              title: "Frontend with React",
              content: "Building the user interface:\n\n1. Create React app\n   npx create-react-app client\n   cd client\n   npm start\n\n2. Component structure\n   function App() {\n     return (\n       <div className=\"App\">\n         <Header />\n         <ProductList />\n         <Footer />\n       </div>\n     );\n   }\n\n3. State management\n   const [products, setProducts] = useState([]);\n   useEffect(() => {\n     fetchProducts();\n   }, []);\n\n4. API integration\n   const fetchProducts = async () => {\n     const res = await axios.get('/api/products');\n     setProducts(res.data);\n   };"
            },
            {
              title: "Database Design with MongoDB",
              content: "Designing data models for MERN applications:\n\n1. Schema definition\n   const productSchema = new mongoose.Schema({\n     name: { type: String, required: true },\n     price: { type: Number, required: true },\n     description: String,\n     category: String,\n     imageUrl: String\n   }, { timestamps: true });\n\n2. Model creation\n   const Product = mongoose.model('Product', productSchema);\n\n3. CRUD operations\n   - Create: Product.create(data)\n   - Read: Product.find(), Product.findById(id)\n   - Update: Product.findByIdAndUpdate(id, data)\n   - Delete: Product.findByIdAndDelete(id)\n\n4. Relationships\n   - Reference: { user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' } }\n   - Population: .populate('user')"
            },
            {
              title: "Authentication and Security",
              content: "Implementing user authentication:\n\n1. User model\n   const userSchema = new mongoose.Schema({\n     name: String,\n     email: { type: String, unique: true },\n     password: String,\n     role: { type: String, enum: ['user', 'admin'], default: 'user' }\n   });\n\n2. Password hashing\n   const bcrypt = require('bcryptjs');\n   const hashedPassword = await bcrypt.hash(password, 10);\n\n3. JWT tokens\n   const jwt = require('jsonwebtoken');\n   const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET);\n\n4. Middleware\n   const auth = (req, res, next) => {\n     const token = req.header('Authorization');\n     if (!token) return res.status(401).json({ message: 'Access denied' });\n     try {\n       const verified = jwt.verify(token, process.env.JWT_SECRET);\n       req.user = verified;\n       next();\n     } catch (err) {\n       res.status(400).json({ message: 'Invalid token' });\n     }\n   };"
            },
            {
              title: "Deployment and Production",
              content: "Deploying MERN applications:\n\n1. Build React app\n   npm run build\n\n2. Serve static files\n   app.use(express.static(path.join(__dirname, 'client/build')));\n   app.get('*', (req, res) => {\n     res.sendFile(path.join(__dirname, 'client/build', 'index.html'));\n   });\n\n3. Environment variables\n   - MONGO_URI: Database connection string\n   - JWT_SECRET: Secret key for tokens\n   - NODE_ENV: 'production'\n\n4. Hosting options\n   - Heroku: Simple deployment\n   - DigitalOcean: VPS for more control\n   - AWS: Scalable cloud infrastructure\n   - Vercel/Netlify: Frontend hosting with serverless functions\n\n5. Security best practices\n   - HTTPS everywhere\n   - Input validation\n   - Rate limiting\n   - CORS configuration\n   - Helmet.js for security headers"
            }
          ]
        }
      ];

      await Course.insertMany(courses);
      console.log("Courses with reading lessons seeded");
    } else {
      console.log("Courses already exist");
    }

    console.log("Seeding completed");
  } catch (error) {
    console.error("Seeding error:", error);
  } finally {
    mongoose.connection.close();
  }
};

seedUsers();
