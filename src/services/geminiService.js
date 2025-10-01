import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.REACT_APP_GEMINI_API_KEY;
const USE_FALLBACK = !API_KEY;

let genAI = null;
if (API_KEY) {
  genAI = new GoogleGenerativeAI(API_KEY);
}

// Fallback responses for when API key is not available
const getFallbackResponse = (prompt) => {
  const lowerPrompt = prompt.toLowerCase();
  
  // Greetings
  if (lowerPrompt.includes('hello') || lowerPrompt.includes('hi') || lowerPrompt.includes('hey')) {
    return `Hello! 👋 I'm your AI Blood Donation Assistant. I'm here to help you save lives through blood donation!

I can answer questions about:
• Blood group compatibility
• Donation eligibility and requirements
• Finding nearby camps
• Health benefits and tips
• Donation frequency
• Emergency procedures
• Common myths and facts

What would you like to know? Feel free to ask me anything! 🩸`;
  }
  
  // Thank you
  if (lowerPrompt.includes('thank') || lowerPrompt.includes('thanks')) {
    return `You're very welcome! 😊 

Remember, every blood donation can save up to 3 lives. Your interest in helping others is truly appreciated!

Is there anything else you'd like to know about blood donation? I'm here to help! ❤️`;
  }
  
  // Blood group compatibility
  if (lowerPrompt.includes('blood group') || lowerPrompt.includes('compatible') || lowerPrompt.includes('blood type')) {
    return `Blood Group Compatibility Guide:

**Universal Donor:** O- (can donate to all blood groups)
**Universal Recipient:** AB+ (can receive from all blood groups)

**Compatibility Chart:**
- A+ can donate to: A+, AB+
- A- can donate to: A+, A-, AB+, AB-
- B+ can donate to: B+, AB+
- B- can donate to: B+, B-, AB+, AB-
- AB+ can donate to: AB+
- AB- can donate to: AB+, AB-
- O+ can donate to: A+, B+, AB+, O+
- O- can donate to: All blood groups

Would you like to know more about a specific blood group?`;
  }
  
  // Donation frequency
  if (lowerPrompt.includes('how often') || lowerPrompt.includes('frequency')) {
    return `Blood Donation Frequency Guidelines:

**Whole Blood:** Every 56 days (8 weeks)
**Platelets:** Every 7 days, up to 24 times per year
**Plasma:** Every 28 days, up to 13 times per year
**Double Red Cells:** Every 112 days (16 weeks)

It's important to wait the recommended time between donations to allow your body to fully recover. Always consult with medical staff at the donation center for personalized advice.

Is there anything else you'd like to know about blood donation?`;
  }
  
  // Requirements
  if (lowerPrompt.includes('requirement') || lowerPrompt.includes('eligib')) {
    return `Blood Donation Requirements:

**Age:** 18-65 years (varies by country)
**Weight:** Minimum 50 kg (110 lbs)
**Health:** Good general health, no fever or illness
**Hemoglobin:** Adequate levels (checked before donation)

**You CANNOT donate if you:**
- Have a cold, flu, or infection
- Are pregnant or breastfeeding
- Recently had surgery or tattoo (within 6 months)
- Have certain medical conditions (HIV, Hepatitis, etc.)
- Recently traveled to malaria-endemic areas

Always consult with medical staff for a complete eligibility check!`;
  }
  
  // Benefits
  if (lowerPrompt.includes('benefit') || lowerPrompt.includes('why donate')) {
    return `Benefits of Blood Donation:

**Health Benefits:**
✓ Free health screening
✓ Reduces risk of heart disease
✓ Burns calories (650 per donation!)
✓ Stimulates blood cell production
✓ May reduce cancer risk

**Social Benefits:**
✓ Save up to 3 lives per donation
✓ Sense of community contribution
✓ Free refreshments and snacks
✓ Certificate of appreciation
✓ Priority blood access (in some regions)

**Emotional Benefits:**
✓ Feel good about helping others
✓ Boost self-esteem
✓ Connect with community

Every donation makes a difference! 💉❤️`;
  }
  
  // Find camps
  if (lowerPrompt.includes('camp') || lowerPrompt.includes('where') || lowerPrompt.includes('location')) {
    return `Finding Blood Donation Camps:

You can find nearby camps through:
1. Visit our Camps page on the website
2. Check the upcoming camps section on the home page
3. Contact local blood banks or hospitals
4. Check with community centers

**Upcoming Features:**
- AI-powered camp recommendations based on your location
- Real-time camp availability
- Easy online registration

Would you like me to help you with anything else about blood donation?`;
  }
  
  // Emergency
  if (lowerPrompt.includes('emergency') || lowerPrompt.includes('urgent')) {
    return `Emergency Blood Donation:

**In case of urgent blood need:**
1. Contact nearest blood bank immediately
2. Call emergency helpline: 1910 (India) or local emergency number
3. Reach out to local hospitals
4. Post on social media with blood group needed
5. Contact registered blood donor organizations

**For O- blood (universal donor):**
This is the most critical blood type in emergencies as it can be given to anyone.

**Important:** Always verify the blood requirement through official channels before donating.

Is there a specific emergency situation you need help with?`;
  }
  
  // Health/AI analysis
  if (lowerPrompt.includes('health') || lowerPrompt.includes('score') || lowerPrompt.includes('ai')) {
    return `AI Health Analysis Features:

Our AI-powered system provides:
✓ Personalized health score based on donation history
✓ Optimal donation timing recommendations
✓ Health trend analysis
✓ Eligibility predictions
✓ Nutritional recommendations

**To get your health score:**
1. Log in to your account
2. Visit your dashboard
3. View AI insights section

The AI analyzes your donation patterns, recovery time, and health metrics to provide personalized recommendations.

Would you like to know more about our AI features?`;
  }
  
  // Myths and facts
  if (lowerPrompt.includes('myth') || lowerPrompt.includes('fact') || lowerPrompt.includes('misconception')) {
    return `Blood Donation Myths vs Facts:

**Myth:** Donating blood weakens you
**Fact:** Your body replaces the blood volume within 24-48 hours!

**Myth:** Blood donation is painful
**Fact:** You'll feel a small pinch, similar to a vaccine

**Myth:** You can get diseases from donating
**Fact:** All equipment is sterile and single-use. Impossible to get infected!

**Myth:** Vegetarian can't donate blood
**Fact:** Anyone meeting health criteria can donate, regardless of diet

**Myth:** You need to know your blood group
**Fact:** Blood banks will test and tell you your blood group

Have more questions? Feel free to ask!`;
  }
  
  // Preparation/Before donation
  if (lowerPrompt.includes('prepare') || lowerPrompt.includes('before donation') || lowerPrompt.includes('what to do before')) {
    return `Preparing for Blood Donation:

**24 Hours Before:**
✓ Get good sleep (7-8 hours)
✓ Stay hydrated - drink plenty of water
✓ Eat iron-rich foods (spinach, red meat, beans)
✓ Avoid alcohol

**Day of Donation:**
✓ Eat a healthy meal 2-3 hours before
✓ Drink 2-3 glasses of water
✓ Wear comfortable clothing with sleeves that roll up
✓ Bring ID and donor card (if you have one)
✓ Avoid fatty foods

**What to Bring:**
- Valid ID proof
- List of medications (if any)
- Donor card (if previous donor)

You'll be in great shape to donate! Any other questions?`;
  }
  
  // After donation care
  if (lowerPrompt.includes('after donation') || lowerPrompt.includes('post donation') || lowerPrompt.includes('after donating')) {
    return `After Donation Care:

**Immediately After:**
✓ Rest for 10-15 minutes
✓ Have refreshments provided
✓ Keep bandage on for 4-5 hours
✓ Avoid heavy lifting for 24 hours

**First 24 Hours:**
✓ Drink extra fluids (8-10 glasses of water)
✓ Eat iron-rich foods
✓ Avoid alcohol and smoking
✓ Don't do strenuous exercise
✓ If you feel dizzy, lie down immediately

**Warning Signs (Call doctor if):**
- Continuous bleeding from puncture site
- Severe bruising or pain
- Feeling faint after several hours
- Fever or infection signs

Most people feel fine immediately after! Take care of yourself! 💪`;
  }
  
  // Side effects
  if (lowerPrompt.includes('side effect') || lowerPrompt.includes('risk') || lowerPrompt.includes('danger')) {
    return `Blood Donation Side Effects & Risks:

**Common (Normal):**
✓ Slight bruising at needle site
✓ Mild fatigue for a few hours
✓ Temporary lightheadedness
✓ Thirst

**Rare:**
- Nausea or vomiting
- Dizziness
- Fainting (vasovagal reaction)
- Nerve irritation (very rare)

**Important:**
- All equipment is sterile and single-use
- You CANNOT get HIV, Hepatitis, or any disease from donating
- Trained professionals monitor you throughout
- Serious complications are extremely rare (< 0.1%)

**Benefits far outweigh risks!** Millions donate safely every year. Any concerns?`;
  }
  
  // Process/procedure
  if (lowerPrompt.includes('process') || lowerPrompt.includes('procedure') || lowerPrompt.includes('what happens') || lowerPrompt.includes('how does')) {
    return `Blood Donation Process:

**Step 1: Registration (5 min)**
- Fill out health questionnaire
- Show ID
- Get donor number

**Step 2: Health Screening (10 min)**
- Check temperature, blood pressure, pulse
- Test hemoglobin levels
- Brief medical history review
- Ensure you're fit to donate

**Step 3: Donation (10-15 min)**
- Sit in comfortable chair
- Arm cleaned with antiseptic
- Needle inserted (slight pinch)
- Blood collected (about 450ml)
- Squeeze stress ball occasionally

**Step 4: Rest & Refreshments (10 min)**
- Bandage applied
- Rest and have snacks
- Receive certificate

**Total Time:** 45-60 minutes
**Actual Donation:** Only 10-15 minutes!

It's quick, easy, and saves lives! Questions?`;
  }
  
  // Age related
  if (lowerPrompt.includes('age') || lowerPrompt.includes('how old') || lowerPrompt.includes('young') || lowerPrompt.includes('senior')) {
    return `Age Requirements for Blood Donation:

**Standard Age Range:**
- Minimum: 18 years old
- Maximum: 65 years old
- First-time donors: Usually up to 60 years

**Special Cases:**
- 16-17 years: May donate with parental consent (varies by location)
- Above 65: May donate if regular donor and medically fit
- Above 70: Requires doctor's approval

**Why Age Matters:**
- Younger donors: Better recovery
- Older donors: More health considerations
- Regular donors: Can continue longer if healthy

**Important:** Age is just one factor. Overall health is most important!

Are you within the age range? Any other questions?`;
  }
  
  // Weight related
  if (lowerPrompt.includes('weight') || lowerPrompt.includes('how heavy') || lowerPrompt.includes('kg') || lowerPrompt.includes('pounds')) {
    return `Weight Requirements for Blood Donation:

**Minimum Weight:**
- 50 kg (110 lbs) for whole blood donation
- 55 kg (121 lbs) for platelet donation

**Why Weight Matters:**
- Blood volume is proportional to body weight
- Ensures safe donation amount
- Prevents adverse reactions
- Maintains donor safety

**If You're Under 50 kg:**
- Wait until you reach minimum weight
- Focus on healthy weight gain
- Consider other ways to help (volunteering, spreading awareness)

**Other Factors:**
- Height is also considered
- Body Mass Index (BMI) checked
- Overall health more important than just weight

**Tip:** Maintain healthy weight through balanced diet and exercise!

Any other questions about eligibility?`;
  }
  
  // Tattoo/piercing related
  if (lowerPrompt.includes('tattoo') || lowerPrompt.includes('piercing') || lowerPrompt.includes('body art')) {
    return `Tattoos, Piercings & Blood Donation:

**Recent Tattoo/Piercing:**
- Wait 6 months after getting tattoo
- Wait 6 months after body piercing
- Ear piercing: Usually 6 months wait

**Why the Wait?**
- Risk of bloodborne infections
- Ensures complete healing
- Safety precaution for recipients

**Exceptions:**
- Tattoos from licensed, regulated facilities: May donate sooner (check local rules)
- Medical piercings: Consult blood bank

**After Waiting Period:**
- Completely safe to donate
- No permanent disqualification
- Regular donation schedule resumes

**Planning a Tattoo?**
Consider timing if you're a regular donor!

Have a tattoo or piercing? When did you get it?`;
  }
  
  // Medication related
  if (lowerPrompt.includes('medication') || lowerPrompt.includes('medicine') || lowerPrompt.includes('drug') || lowerPrompt.includes('pills')) {
    return `Medications & Blood Donation:

**Generally OK to Donate:**
✓ Birth control pills
✓ Blood pressure medication
✓ Thyroid medication
✓ Vitamins and supplements
✓ Allergy medications (antihistamines)

**May Need to Wait:**
- Antibiotics: Wait until treatment complete
- Aspirin: Wait 2 days for platelet donation
- Accutane: Wait 1 month after last dose

**Cannot Donate:**
- Blood thinners (warfarin, heparin)
- Certain acne medications
- Some psychiatric medications
- Experimental drugs

**Important:**
- Always inform staff about ALL medications
- Bring list of current medications
- Staff will determine eligibility
- Many medications don't affect donation

**Best Practice:** Call blood bank beforehand if unsure!

Are you taking any medications?`;
  }
  
  // Pregnancy/breastfeeding
  if (lowerPrompt.includes('pregnan') || lowerPrompt.includes('breastfeed') || lowerPrompt.includes('nursing') || lowerPrompt.includes('expecting')) {
    return `Pregnancy, Breastfeeding & Blood Donation:

**During Pregnancy:**
❌ Cannot donate blood
- Body needs extra blood for baby
- Risk of anemia
- Focus on your health first

**After Delivery:**
- Wait 6 months after delivery
- Wait 6 months after miscarriage/abortion
- Ensures complete recovery

**While Breastfeeding:**
- Wait 6 months after delivery
- Some centers allow after 3 months
- Depends on local guidelines
- Your health and baby's needs come first

**After Breastfeeding:**
- Can resume normal donation
- No permanent restrictions
- Welcome back as donor!

**Important:**
- Your body needs time to recover
- Iron levels need to normalize
- Baby's nutrition is priority

**Alternative Ways to Help:**
- Organize blood drives
- Spread awareness
- Encourage others to donate

Taking care of yourself and baby is most important! 👶❤️`;
  }
  
  // Travel related
  if (lowerPrompt.includes('travel') || lowerPrompt.includes('abroad') || lowerPrompt.includes('foreign') || lowerPrompt.includes('country')) {
    return `Travel & Blood Donation:

**Recent Travel May Require Wait:**

**Malaria Risk Areas:**
- Wait 3 months after return
- Includes: Parts of Africa, Asia, South America
- Even if you didn't get sick

**Other Infectious Disease Areas:**
- Zika virus areas: 3 months wait
- Mad cow disease areas (UK 1980-1996): May be permanently deferred

**General Travel:**
- Most countries: No restriction
- Short trips: Usually OK
- Long stays: May need evaluation

**Before Traveling:**
- Check if destination affects eligibility
- Plan donation timing
- Get travel vaccinations early

**After Returning:**
- Inform blood bank of travel history
- They'll determine waiting period
- Keep travel records

**Tip:** Donate before traveling to malaria-risk areas!

Where did you travel recently?`;
  }
  
  // Default response
  return `Hello! I'm your AI Blood Donation Assistant. 🩸

I can help you with:
- Blood group compatibility information
- Donation requirements and eligibility
- Finding nearby donation camps
- Health benefits of donating blood
- Donation frequency guidelines
- Emergency blood donation procedures
- Myths and facts about blood donation

**Note:** I'm currently running in offline mode. For advanced AI features, please ensure the Gemini API key is configured.

What would you like to know about blood donation?`;
};

export const generateResponse = async (prompt) => {
  // Use fallback if no API key
  if (USE_FALLBACK) {
    console.warn('Gemini API key not found, using fallback responses');
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    return getFallbackResponse(prompt);
  }
  
  // Use Gemini API
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    // Enhanced prompt for blood donation context
    const enhancedPrompt = `You are a helpful AI assistant for a blood donation platform called BloodConnect. 
    Answer the following question about blood donation, health, or related topics in a friendly and informative way.
    Keep responses concise but helpful. Use emojis where appropriate.
    
    User question: ${prompt}`;
    
    const result = await model.generateContent(enhancedPrompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Gemini API Error:', error);
    // Fallback to local responses on error
    console.warn('Falling back to local responses due to API error');
    return getFallbackResponse(prompt);
  }
};