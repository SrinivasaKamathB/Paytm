// Dynamic Conversational & Emotional Companion Engine for "Aanya" (Paytm AI Life & Shopping Partner)
// Deep Emotional Intelligence + Real-Time Recipe, Servings & Budget Scaling Engine

export function parseMealQuery(text) {
  const lower = (text || '').toLowerCase();
  
  // Extract number of people: e.g. "5 people", "5 log", "for 4", "3 servings"
  let people = 4;
  const peopleMatch = lower.match(/(\d+)\s*(?:people|persons?|log|members?|servings?|bando?)/) ||
                      lower.match(/(?:for|ke liye)\s*(\d+)/);
  if (peopleMatch) {
    people = Math.max(1, parseInt(peopleMatch[1], 10));
  }

  // Extract budget: e.g. "budget is 1000", "₹1000", "1000 budget", "under 500"
  let budget = null;
  const budgetMatch = lower.match(/(?:budget\s*(?:is|of)?|under|within|upto|₹|rs\.?)\s*(\d+)/) ||
                      lower.match(/(\d+)\s*(?:budget|rupaye|rs|inr)/);
  if (budgetMatch) {
    budget = parseInt(budgetMatch[1], 10);
  }

  // Identify dish
  let dish = null;
  if (lower.includes('biryani') || lower.includes('biriyani')) dish = 'biryani';
  else if (lower.includes('paneer') || lower.includes('butter masala')) dish = 'paneer';
  else if (lower.includes('fried rice') || lower.includes('rice') || lower.includes('chawal')) dish = 'fried-rice';
  else if (lower.includes('chai') || lower.includes('samosa') || lower.includes('tea') || lower.includes('nashta')) dish = 'chai-nashta';

  return { dish, people, budget };
}

export function buildDynamicBiryani(people = 5, budget = 1000) {
  const riceKg = people <= 3 ? '500g' : people <= 6 ? '1 kg' : '1.5 kg';
  const ricePrice = people <= 3 ? 65 : people <= 6 ? 130 : 195;
  const paneerGm = people <= 3 ? '250g' : '500g';
  const paneerPrice = people <= 3 ? 95 : 190;
  const gheePrice = 85;
  const masalaPrice = 55;
  const onionPrice = people <= 3 ? 15 : 25;
  const dahiPrice = 30;
  const pudinaPrice = 20;

  const items = [
    { id: 'bir-1', name: `Royal Daawat Basmati Rice (${riceKg})`, quantity: riceKg, price: ricePrice, inPantry: false, category: 'Grains' },
    { id: 'bir-2', name: `Fresh Malai Paneer / Veggies (${paneerGm})`, quantity: paneerGm, price: paneerPrice, inPantry: false, category: 'Dairy' },
    { id: 'bir-3', name: 'Desi Cow Ghee (100ml pouch)', quantity: '100ml', price: gheePrice, inPantry: false, category: 'Dairy' },
    { id: 'bir-4', name: 'Shahi Biryani Masala + Whole Khada Masala', quantity: '1 pack (65g)', price: masalaPrice, inPantry: false, category: 'Spices' },
    { id: 'bir-5', name: 'Fresh Red Onions (for Golden Birista)', quantity: people <= 3 ? '500g' : '1 kg', price: onionPrice, inPantry: false, category: 'Veggies' },
    { id: 'bir-6', name: 'Fresh Dahi / Thick Curd', quantity: '200g pouch', price: dahiPrice, inPantry: false, category: 'Dairy' },
    { id: 'bir-7', name: 'Fresh Pudina (Mint) & Coriander', quantity: '1 bunch', price: pudinaPrice, inPantry: false, category: 'Veggies' }
  ];

  const total = items.reduce((sum, it) => sum + it.price, 0);

  return {
    id: 'shahi-dum-biryani',
    title: `Shahi Dum Biryani (${people} Servings)`,
    description: `Authentic aromatic dum biryani scaled for ${people} people from Srinivasa Kamath Stores`,
    servings: people,
    prepTime: '45 mins',
    items,
    total,
    budget,
    substitution: {
      missingItem: 'Desi Ghee',
      replacementItem: 'Amul Butter or Refined Cooking Oil',
      savings: 35,
      reason: 'Butter can be used to fry golden onions and layer the dum with rich aroma.'
    }
  };
}

export function buildDynamicPaneer(people = 4, budget = 800) {
  const paneerGm = people <= 3 ? '250g' : '500g';
  const paneerPrice = people <= 3 ? 95 : 190;
  const butterPrice = 58;
  const tomatoPrice = people <= 3 ? 25 : 40;
  const creamPrice = 40;
  const masalaPrice = 30;

  const items = [
    { id: 'pbm-1', name: `Fresh Malai Paneer (${paneerGm})`, quantity: paneerGm, price: paneerPrice, inPantry: false, category: 'Dairy' },
    { id: 'pbm-2', name: 'Amul Butter (100g pack)', quantity: '100g pack', price: butterPrice, inPantry: false, category: 'Dairy' },
    { id: 'pbm-3', name: 'Fresh Ripe Tomatoes (1 kg)', quantity: '1 kg', price: tomatoPrice, inPantry: false, category: 'Veggies' },
    { id: 'pbm-4', name: 'Fresh Cream / Malai', quantity: '100ml pack', price: creamPrice, inPantry: false, category: 'Dairy' },
    { id: 'pbm-5', name: 'Kasuri Methi & Shahi Gravy Spices', quantity: '1 pack', price: masalaPrice, inPantry: false, category: 'Spices' }
  ];

  const total = items.reduce((sum, it) => sum + it.price, 0);

  return {
    id: 'paneer-butter-masala',
    title: `Paneer Butter Masala (${people} Servings)`,
    description: `Rich, creamy tomato gravy with soft paneer cubes scaled for ${people} people`,
    servings: people,
    prepTime: '30 mins',
    items,
    total,
    budget,
    substitution: {
      missingItem: 'Fresh Cream',
      replacementItem: 'Boiled Cashew Paste or Milk Whisked with Butter',
      savings: 20,
      reason: 'If cream is unavailable, whisked milk and butter mimics the rich velvety gravy.'
    }
  };
}

export class AgentDialogEngine {
  constructor() {
    this.historyCount = 0;
    this.lastIntent = null;
    this.lastResponseIdx = {};
  }

  getVariant(intent, generatorList, context) {
    const list = typeof generatorList === 'function' ? generatorList(context) : generatorList;
    const prevIdx = this.lastResponseIdx[intent] ?? -1;
    let nextIdx = Math.floor(Math.random() * list.length);
    if (list.length > 1 && nextIdx === prevIdx) {
      nextIdx = (nextIdx + 1) % list.length;
    }
    this.lastResponseIdx[intent] = nextIdx;
    return list[nextIdx];
  }

  processMessage(userText, context) {
    const text = (userText || '').trim();
    const lower = text.toLowerCase();
    this.historyCount++;

    const {
      cartItems = [],
      finalTotal = 190,
      selectedRecipe = null,
      pantryDeducted = false,
      substitutionApplied = false,
      bargainApplied = false,
      merchantName = 'Srinivasa Kamath Stores'
    } = context;

    // 0. PAYTM VOICE GULLAK (MIDDLE-CLASS SPARE CHANGE MICRO-SAVINGS VAULT)
    if (
      lower.includes('gullak') || lower.includes('gulak') || lower.includes('piggy') || 
      lower.includes('spare change') || lower.includes('micro saving') || lower.includes('chutta') ||
      (lower.includes('bachat') && (lower.includes('kaise') || lower.includes('kya hai') || lower.includes('karo')))
    ) {
      this.lastIntent = 'GULLAK_EXPLANATION';
      const gullakSaved = localStorage.getItem('gullak_total') || '2465';
      const reply = `Aadarniya sir, Paytm Voice Gullak hamare middle-class parivaar ke liye ek vardan hai! Har UPI bhugtan par maatra ₹10 se ₹20 ka chutta round up hokar aapke gupt Gullak me save ho jata hai. Dukandar ko unka poora bill milta hai (Soundbox sirf unka bill bolega), aur bina kisi dawab ke aapke paas mahine ke aakhir me ₹${gullakSaved} se zyada ki bachat jama ho chuki hai! Kahiye toh agle payment par ₹15 auto-save kar doon?`;

      return {
        reply,
        action: null,
        suggestions: ['Haan agle bill par ₹15 save karo', '5 logon ke liye Biryani budget 1000', 'Paytm QR dikhao']
      };
    }

    // A. DYNAMIC BUDGET & DISH & PEOPLE QUERY (e.g. "budget is 1000 and i wanna make biriyani for 5 people")
    const parsed = parseMealQuery(text);

    if (parsed.dish === 'biryani') {
      const scaledRecipe = buildDynamicBiryani(parsed.people, parsed.budget || 1000);
      this.lastIntent = 'CUSTOM_BIRYANI';
      
      let budgetText = '';
      if (parsed.budget) {
        const savings = parsed.budget - scaledRecipe.total;
        if (savings >= 0) {
          budgetText = `Aapka kul kharch maatra ₹${scaledRecipe.total} hua hai, jo aapke ₹${parsed.budget} ke budget ke andar bohot aaram se fit ho gaya hai — poore ₹${savings} ki bachat hui hai!`;
        } else {
          budgetText = `Aapka kul bill ₹${scaledRecipe.total} banta hai.`;
        }
      } else {
        budgetText = `Kul yog sirf ₹${scaledRecipe.total} banta hai.`;
      }

      const reply = `Aadarniya sir, ${parsed.people} logon ke liye Shahi Dum Biryani ki poori samagri maine Srinivasa Kamath Stores se aapke cart me jod di hai! ${budgetText} Cart me 1kg Royal Basmati chawal, Shahi Biryani Masala, 500g Taaza Paneer, Desi Ghee aur Pudina ready hain. Batayein sir, kya ghar par Basmati chawal ya ghee pehle se maujood hai?`;

      return {
        reply,
        action: { type: 'SET_CUSTOM_RECIPE', recipe: scaledRecipe },
        suggestions: ['Ghar par chawal hai', '₹10 aur round off karo', 'Paytm se payment karein']
      };
    }

    if (parsed.dish === 'paneer' && (parsed.budget || parsed.people !== 4)) {
      const scaledRecipe = buildDynamicPaneer(parsed.people, parsed.budget || 800);
      this.lastIntent = 'CUSTOM_PANEER';

      let budgetText = parsed.budget ? `Aapke ₹${parsed.budget} ke budget me se ₹${parsed.budget - scaledRecipe.total} bachenge!` : '';
      const reply = `Zaroor sir! ${parsed.people} logon ke hisab se Paneer Butter Masala plan kar diya hai (Kul: ₹${scaledRecipe.total}). ${budgetText} Kya butter ghar par hai sir?`;

      return {
        reply,
        action: { type: 'SET_CUSTOM_RECIPE', recipe: scaledRecipe },
        suggestions: ['Butter ghar par hai', 'Cream swap kar do', 'Paytm se pay karein']
      };
    }

    // 1. EMOTION: EXHAUSTION / TIRED / HARD DAY / STRESS
    if (
      lower.includes('thak') || lower.includes('tired') || lower.includes('exhausted') || 
      lower.includes('office') || lower.includes('sir dard') || lower.includes('stress') || 
      lower.includes('kam bohot tha') || lower.includes('energy nahi')
    ) {
      this.lastIntent = 'EMOTION_TIRED';
      const responses = [
        `Arey sir, aap din bhar bohot mehnat karte hain... Pehle aaram se baithiye aur ek lamba saans lijiye. Aaj kitchen me bilkul pareshan hone ki zaroorat nahi hai. Main aapke liye 10-minute me banney wali garma-garam Kadak Adrak Chai aur kurkura halka nashta plan karti hoon. Yeh aapki saari thakan mita dega sir. Kya main Chai Nashta combo set kar doon?`,
        `Main aapki thakan samajh sakti hoon sir. Aise waqt me kitchen me ghanto khada rehna bohot mushkil hota hai. Nishchint rahiye, main sab aasan bana doongi! Halka-phulka comfort food jaise Adrak Chai ya Fried Rice sabse behtar rahega. Kripya thoda paani pijiye aur batayein, kya simple khana pack karwaun?`
      ];

      return {
        reply: this.getVariant('EMOTION_TIRED', responses, context),
        action: { type: 'SELECT_RECIPE', recipeId: 'chai-nashta' },
        suggestions: ['Haan Chai Nashta set kar do', 'Fried Rice banana hai', 'Sirf chai chahiye']
      };
    }

    // 2. EMOTION: SAD / LOW MOOD / UPSET / BAD DAY
    if (
      lower.includes('mood off') || lower.includes('mood kharab') || lower.includes('sad') || 
      lower.includes('acha nahi lag raha') || lower.includes('upset') || lower.includes('ro raha') || 
      lower.includes('bura din') || lower.includes('pareshan')
    ) {
      this.lastIntent = 'EMOTION_SAD';
      const responses = [
        `Mujhe yeh sunkar sach me bohot dukh hua sir... Zindagi me kabhi kabhi aise din aate hain, par aap bilkul akele nahi hain, main hamesha aapke sath hoon. Aise waqt me garma-garam adrak wali chai ya sweet comfort food dil ko sach me sukoon deta hai. Kripya apna dhyan rakhiye sir. Kya main aapke mann ko halka karne ke liye ek pyari si chai aur samosa combo plan karoon?`,
        `Aapka din mushkil raha sir, par nishchint rahiye, yeh waqt bhi guzar jayega aur kal ek nayi shubh subah aayegi. Main aapke liye ek dam calming aur sukoon bhara nashta tayyar karvati hoon jisse aapko thodi rahat mile. Batayein sir, aapke liye kya plan karoon?`
      ];

      return {
        reply: this.getVariant('EMOTION_SAD', responses, context),
        action: { type: 'SELECT_RECIPE', recipeId: 'chai-nashta' },
        suggestions: ['Garam chai aur samosa pack karo', 'Paneer Butter Masala', 'Shukriya Aanya']
      };
    }

    // 3. EMOTION: CELEBRATION / JOY / PROMOTION / SUCCESS / PARTY
    if (
      lower.includes('party') || lower.includes('promotion') || lower.includes('pass') || 
      lower.includes('khush') || lower.includes('celebrate') || lower.includes('mubarak') || 
      lower.includes('jeet') || lower.includes('happy') || lower.includes('good news')
    ) {
      this.lastIntent = 'EMOTION_JOY';
      const responses = [
        `Wah! Lakh lakh badhaiyan sir! Yeh sunkar mera dil sach me khushi se jhoom utha! Aapki kadi mehnat aur lagan ka yeh shandar phal hai sir. Aaj toh dhoom-dham se royal celebration banta hai! Chaliye shahi restaurant-style Paneer Butter Masala ke sath is kamyabi ka jashn manate hain. Batayein sir, celebration shuru karein?`,
        `Kamaal kar diya aapne sir! Dil se bohot bohot mubarakbaad. Aapki is jeet par hum sabko garv hai. Aaj kuch lajawab aur special banna chahiye! Maine aapke celebration ke liye rich Paneer Butter Masala plan kiya hai. Bataiye sir, order conform karein?`
      ];

      return {
        reply: this.getVariant('EMOTION_JOY', responses, context),
        action: { type: 'SELECT_RECIPE', recipeId: 'paneer-butter-masala' },
        suggestions: ['Haan Paneer Butter Masala celebrate karein', 'Chai Nashta combo', 'Paytm se pay karein']
      };
    }

    // 4. EMOTION: RAIN / WEATHER / ROMANTIC / COZY
    if (
      lower.includes('barish') || lower.includes('baarish') || lower.includes('rain') || 
      lower.includes('mausam') || lower.includes('weather') || lower.includes('thand') || 
      lower.includes('suhana')
    ) {
      this.lastIntent = 'EMOTION_WEATHER';
      const responses = [
        `Wah sir, kitna manmohak aur suhana mausam hai! Aisi rimjhim baarish me khidki ke paas baith kar garma-garam chai ki chuski aur taaza kurkure samose se behtar kuch ho hi nahi sakta! Chaliye is pyare mausam ka poora maza lete hain. Main Srinivasa Kamath Stores se Adrak Chai aur 3 Samose ka nashta pack karwati hoon sir!`,
        `Baarish ke mausam me toh bas dil karta hai ki kuch garma-garam aur lajawab mil jaye! Maine aapke liye classic Chai aur Samose ka combination socha hai — kul bill sirf ₹93. Batayein sir, tayyar karein?`
      ];

      return {
        reply: this.getVariant('EMOTION_WEATHER', responses, context),
        action: { type: 'SELECT_RECIPE', recipeId: 'chai-nashta' },
        suggestions: ['Chai aur Samosa pack karo', 'Cheeni ghar par hai', 'Paytm QR dikhao']
      };
    }

    // 5. EMOTION: BUDGET-FRIENDLY / LOW FUNDS / VALUE
    if (
      lower.includes('paise kam') || lower.includes('budget') || lower.includes('sasta') || 
      lower.includes('paisa nahi') || lower.includes('pocket') || lower.includes('bachat')
    ) {
      this.lastIntent = 'EMOTION_BUDGET';
      const responses = [
        `Main bilkul samajh sakti hoon sir. Hamari dosti me koi dikhawa nahi hai! Main aapko bilkul budget-friendly, maatra ₹90 ke andar sabse swadist aur pet bharne wala meal plan karke deti hoon, bina swaad kam kiye. Chawal ghar par ho toh bill aur bhi kam ho jayega sir. Main poori bachat karwaungi!`,
        `Aadarniya sir, samajhdari se kharch karna hi asli hunar hai. Main Srinivasa Kamath Stores ke mandi rates compare karke aapke liye sabse kifaayati combo tayyar karti hoon. Aap nishchint rahiye, ek ek rupaya bachega!`
      ];

      return {
        reply: this.getVariant('EMOTION_BUDGET', responses, context),
        action: null,
        suggestions: ['Haan budget plan karo', 'Chawal ghar par hai', '₹10 aur round off karo']
      };
    }

    // 6. DISH RECIPE: Paneer Butter Masala
    if (lower.includes('paneer') || lower.includes('butter masala') || lower.includes('shahi paneer')) {
      this.lastIntent = 'RECIPE_PANEER';
      return {
        reply: `Wah sir, lajawab chunav! Paneer Butter Masala bananey ke liye taaza Malai Paneer, Amul Butter aur desi tamatar ka intezam ho gaya hai. Kul yog ₹290 hai sir. Batayein, kya butter aur masale aapke kitchen me pehle se maujood hain taaki hum bill kam kar sakein?`,
        action: { type: 'SELECT_RECIPE', recipeId: 'paneer-butter-masala' },
        suggestions: ['Haan butter ghar par hai', 'Cream swap kar do', 'Paytm se pay karein']
      };
    }

    // 7. DISH RECIPE: Chai & Samosa Nashta
    if (lower.includes('chai') || lower.includes('tea') || lower.includes('samosa') || lower.includes('nashta')) {
      this.lastIntent = 'RECIPE_CHAI';
      return {
        reply: `Ji zaroor sir! Sham ke liye garma-garam Adrak chai aur 3 kurkure aloo samose ka combo taiyar hai. Kul rashi sirf ₹93 banti hai sir. Kya cheeni aur patti ghar par rakhi hui hai?`,
        action: { type: 'SELECT_RECIPE', recipeId: 'chai-nashta' },
        suggestions: ['Cheeni ghar par hai', 'Paytm UPI se pay karo', 'Ek samosa aur jodo']
      };
    }

    // 8. DISH RECIPE: Veg Fried Rice
    if (lower.includes('fried rice') || lower.includes('rice') || lower.includes('chawal')) {
      this.lastIntent = 'RECIPE_RICE';
      return {
        reply: `Zaroor aadarniya sir! Veg Fried Rice ke liye fragrant Basmati chawal, soya sauce, gajar aur shimla mirch note kar li gayi hain. Kul bill ₹210 banta hai sir. Batayein, kya chawal pantry me pehle se hai jisse bachat ho sake?`,
        action: { type: 'SELECT_RECIPE', recipeId: 'veg-fried-rice' },
        suggestions: ['Haan chawal ghar par hai', 'Spring onions swap karo', 'Paytm se pay karo']
      };
    }

    // 9. PANTRY DEDUCTION
    if (
      lower.includes('ghar') || lower.includes('already') || lower.includes('pantry') ||
      lower.includes('hata do') || lower.includes('pehle se hai') || lower.includes('rakha hai')
    ) {
      this.lastIntent = 'PANTRY';
      return {
        reply: `Bohot samajhdari ka faisla sir! Maine chawal ko bill se minus kar diya hai, jisse aapka bill seedha kam ho gaya hai! Dukandar ke paas spring onions abhi stock me nahi hain. Kya main aapke liye fresh laal pyaaz aur hara dhaniya badal doon? Isse ₹15 aur bach jayenge sir!`,
        action: { type: 'DEDUCT_PANTRY' },
        suggestions: ['Haan swap kar do', 'Direct Paytm QR dikhao', '₹10 aur kam karo']
      };
    }

    // 10. CULINARY SUBSTITUTION
    if (lower.includes('swap') || lower.includes('badal') || lower.includes('substitute') || lower.includes('pyaaz')) {
      this.lastIntent = 'SUBSTITUTION';
      return {
        reply: `Aapka aadesh sar-aankhon par sir! Maine desi laal pyaaz aur hari dhaniya swap kar diya hai. ₹15 aur kam ho gaye sir! Ab antim bill sirf ₹${Math.max(10, finalTotal - 15)} banta hai. Kya dukandar se thoda bhao-taal karke ₹10 aur kam karwayein?`,
        action: { type: 'APPLY_SWAP' },
        suggestions: ['Bhaiya ₹10 round off karo', 'Paytm QR dikhao', 'Khatam, pay karo']
      };
    }

    // 11. BARGAIN & ROUND OFF
    if (
      lower.includes('bargain') || lower.includes('kam') || lower.includes('discount') ||
      lower.includes('round') || lower.includes('bhaiya') || lower.includes('sasta')
    ) {
      this.lastIntent = 'BARGAIN';
      return {
        reply: `Dukandar se baat ho gayi sir! Unhone aapke samman me ₹10 ka discount sweekar kar liya hai. Final bill poora round off ho gaya hai! Main Srinivasa Kamath Stores ka Paytm QR screen par load kar rahi hoon sir.`,
        action: { type: 'APPLY_BARGAIN_AND_SHOW_QR' },
        suggestions: ['Paytm se UPI bhugtan karein', 'Receipt dikhao', 'Shukriya Aanya']
      };
    }

    // 12. CHECKOUT & PAYMENT
    if (
      lower.includes('pay') || lower.includes('qr') || lower.includes('checkout') ||
      lower.includes('bhugtan') || lower.includes('paisa')
    ) {
      this.lastIntent = 'PAYMENT';
      return {
        reply: `Ji zaroor aadarniya sir! Srinivasa Kamath Stores ke liye ₹${finalTotal} ka verified Paytm UPI QR code screen par hazir hai. Kripya scan karke bhugtan karein, laptop Soundbox turant aawaz dega!`,
        action: { type: 'SHOW_QR' },
        suggestions: ['Paytm UPI bhugtan ho gaya', 'Soundbox chime check karo']
      };
    }

    // 13. GREETINGS & INTRO
    if (lower.match(/\b(namaste|hello|hi|hey|pranam|kaise ho|aap kaise ho|aanya)\b/)) {
      this.lastIntent = 'GREETING';
      return {
        reply: `Namaste aadarniya sir! Main Aanya hoon, aapki apni sahayika aur saathi. Main hamesha aapki khushi aur suvidha ke liye yahan hoon. Batayein sir, aaj aapka dil kya khaney ka kar raha hai?`,
        action: null,
        suggestions: ['5 logon ke liye Biryani budget 1000', 'Aaj thak gaya hoon yaar', 'Garma-garam Chai Nashta']
      };
    }

    // 14. COURTESY & THANKS
    if (lower.includes('dhanyawad') || lower.includes('thank') || lower.includes('shukriya') || lower.includes('wah') || lower.includes('badhiya')) {
      return {
        reply: `Yeh toh mera farz aur saubhagya hai sir! Aapka khana behad swadist bane aur aap hamesha muskurate rahein. Main har mod par aapki sahayata ke liye hazir hoon sir.`,
        action: null,
        suggestions: ['Veg Fried Rice', 'Paneer Butter Masala', 'Paytm QR dikhao']
      };
    }

    // 15. DYNAMIC GENERAL CONVERSATION (Tender & Companion-style)
    return {
      reply: `Ji aadarniya sir, maine aapki baat dhyan se note kar li hai. Main aapke har budget, servings aur mood ke hisab se sab kuch plan kar sakti hoon. Batayein sir, aage hum kya plan karein?`,
      action: null,
      suggestions: ['5 logon ke liye Biryani budget 1000', 'Paneer Butter Masala', 'Paytm QR dikhao']
    };
  }
}

export const agentEngine = new AgentDialogEngine();
