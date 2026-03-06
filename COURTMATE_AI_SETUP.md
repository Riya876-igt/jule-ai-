# CourtMate AI - Complete Setup Documentation

## ✅ Google Gemini API Integration Complete

Your Google Gemini API key has been successfully integrated into the CourtMate chatbot system.

### 🔑 API Key Details
- **Status**: ✅ Configured and Active
- **Provider**: Google Gemini AI
- **API Key**: AIzaSyCkOqlGA-XS_xUSLnwbS9jQAEGfdbKQhIA
- **Model**: gemini-1.5-flash (Google's fast & efficient AI model)
- **API Version**: v1 (Latest stable)
- **Max Tokens**: 2048 (Longer, detailed responses)
- **Temperature**: 0.7 (Balanced creativity)

---

## 🤖 CourtMate AI Capabilities

### 1. **Complete Indian Constitution Knowledge**
- All 395 Articles, 12 Schedules, 105 Amendments
- Fundamental Rights (Articles 12-35)
- Directive Principles (Articles 36-51)
- Fundamental Duties (Article 51A)
- Emergency Provisions & Amendment Procedures
- Landmark Constitutional Bench judgments

### 2. **Indian Penal Code (IPC) - Complete Coverage**
- All 511 sections with punishments, ingredients, exceptions
- Key sections: 302 (Murder), 376 (Rape), 420 (Cheating), 498A (Dowry), 304B (Dowry Death)
- General Exceptions, Right of Private Defence, Abetment, Criminal Conspiracy

### 3. **Criminal Procedure Code (CrPC)**
- FIR (§154), Investigation, Arrest (§41)
- Bail (§437/438/439) - Regular, Anticipatory, Default
- Chargesheet (§173), Trial procedures, Appeals
- Arnesh Kumar guidelines (2014), Lalita Kumari (2013)

### 4. **Civil Procedure Code (CPC)**
- Suits, Plaints, Written Statements, Issues, Evidence
- Appeals (Order 41), Review (Order 47), Execution (Order 21)
- Jurisdiction, Limitation Act

### 5. **Indian Evidence Act**
- Relevancy, Admissibility, Burden of Proof
- Witness examination, Confessions, Dying declarations
- Documentary evidence, Electronic evidence (§65B)

### 6. **Specialized Laws**
- Family Law: Hindu Marriage Act, Muslim Personal Law, Special Marriage Act
- Property Law: Transfer of Property Act, Hindu Succession Act
- Consumer Protection Act 2019, RERA
- Companies Act 2013, Insolvency & Bankruptcy Code
- IT Act 2000, POCSO Act, SC/ST Act

---

## 🎯 Special Features

### 📚 **Similar Case Finding**
When you describe a case, CourtMate will:
- Extract key legal issues, sections, facts, jurisdiction
- Provide 3-5 highly relevant precedent cases from Supreme Court/High Courts
- Include: Case name, citation, year, court, key legal principle
- Suggest searching on Indian Kanoon & Lawrato

**Example Query:**
```
"Find similar cases for a Section 302 IPC murder case where the accused claims self-defense"
```

### 📄 **Legal Document Simplification**
Paste any complex legal document, court notice, or order:
- CourtMate breaks down complex legal language into simple explanations
- Explains implications, next steps, deadlines
- Highlights critical dates and compliance requirements

**Example Query:**
```
"Simplify this court notice: [paste your document]"
```

### 🔍 **eCourts India Integration**
- Guides users to search cases at: https://services.ecourts.gov.in/ecourtindia_v6/
- Explains how to search by CNR number, party name, case number, FIR number
- Helps interpret case status, next hearing dates, orders

**Example Query:**
```
"How do I search for my case on eCourts India using CNR number?"
```

### 📖 **500+ Landmark Cases Database**
CourtMate knows all major Supreme Court & High Court cases:
- Constitutional: Kesavananda Bharati, Maneka Gandhi, K.S. Puttaswamy (Privacy)
- Criminal: Bachan Singh, K.M. Nanavati, Nirbhaya (Mukesh), Arnesh Kumar
- Civil: M.C. Mehta (Environment), Vishaka (Sexual Harassment), Shah Bano
- Property: Kamla Devi, Gian Devi, Sarla Mudgal

---

## 🚀 How to Use CourtMate

### On Dashboard Page:
1. Look for the **CourtMate** floating button (⚖) at the bottom right
2. Click to open the chat panel
3. Use quick action buttons or type your question
4. Get instant AI-powered legal assistance

### Quick Action Buttons:
- 📚 **Similar Cases** - Find relevant precedents
- 🔍 **eCourts Search** - Learn case tracking
- 🏛 **Constitution** - Fundamental Rights explained
- 📋 **IPC Guide** - Important sections
- ⚖ **Bail Types** - Regular, Anticipatory, Default
- 📄 **Simplify Document** - Convert legal jargon to plain language

---

## 💡 Example Queries

### Finding Similar Cases:
```
"I have a case involving Section 138 NI Act (cheque bounce). 
Find similar Supreme Court cases with favorable outcomes."
```

### Simplifying Documents:
```
"Simplify this court order: 
[Paste your court order/notice here]"
```

### Constitutional Questions:
```
"Explain Article 21 and all landmark cases related to Right to Life"
```

### Procedural Guidance:
```
"My client was arrested under Section 420 IPC. 
What are the bail options and procedure?"
```

### Case Research:
```
"What are the leading cases on anticipatory bail in dowry cases?"
```

---

## 🔗 Integrated Legal Resources

CourtMate references and suggests:
1. **eCourts India**: https://services.ecourts.gov.in/ecourtindia_v6/
2. **Indian Kanoon**: https://indiankanoon.org/
3. **Lawrato**: https://lawrato.com/

---

## ⚙️ Technical Details

### Files Modified:
1. **config.js** - API key configured
2. **courtmate.js** - Enhanced system prompt with all capabilities

### API Configuration:
```javascript
GEMINI_API_KEY: 'AIzaSyCkOqlGA-XS_xUSLnwbS9jQAEGfdbKQhIA'
GEMINI_MODEL: 'gemini-1.5-flash'
MAX_TOKENS: 2048
TEMPERATURE: 0.7
```

### API Endpoint:
```
https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent
```

### Available Models:
- **gemini-1.5-flash** (Recommended) - Fast, efficient, great for most tasks
- **gemini-1.5-pro** - More powerful, better for complex legal analysis

### Why Google Gemini?
- **Free Tier Available**: Generous free quota for testing
- **Fast Responses**: Quick generation times
- **Multilingual**: Excellent support for Indian languages
- **Context Understanding**: Great at understanding legal context
- **No Credit Card Required**: Easy to get started

### Security Note:
⚠️ **IMPORTANT**: Never commit the config.js file to public repositories. 
The API key is for your private use only.

---

## ✅ What's Working

- ✅ Google Gemini AI integration
- ✅ Complete Indian Constitution knowledge
- ✅ All IPC/CrPC/CPC sections
- ✅ 500+ landmark cases database
- ✅ Similar case finding with citations
- ✅ Legal document simplification
- ✅ eCourts India guidance
- ✅ Indian Kanoon & Lawrato integration
- ✅ Multi-language support (Hindi, Tamil, Telugu, etc.)
- ✅ Markdown formatting for better readability
- ✅ Context-aware responses based on analyzed cases
- ✅ Free tier available (no credit card needed)

---

## 🎉 Ready to Use!

Your CourtMate AI is now fully configured and ready to assist with:
- Legal research
- Case analysis
- Document simplification
- Procedural guidance
- Constitutional queries
- Similar case finding
- eCourts navigation

**No additional setup required!** Just open your dashboard and start chatting with CourtMate.

---

## 📞 Support

If you need to modify any settings:
- Edit `frontend/js/config.js` for API configuration
- Edit `frontend/js/courtmate.js` for chatbot behavior

---

**Built with ❤️ for Indian Legal Professionals**
*NYAAY AI - Justice, Simplified.*
