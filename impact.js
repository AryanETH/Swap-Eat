// U.S. EPA WARM v16, Exhibit 1-10. Net landfill factors converted from
// metric tons CO2e per US short ton to milligrams CO2e per gram of food.
export const impactSource = 'https://www.epa.gov/system/files/documents/2023-12/warm_organic_materials_v16_dec.pdf#page=10';
export const landfillFactors = Object.freeze({Meals:551, Bakery:1091, Produce:254});
export const maxFoodGrams = 10000000;
export const foodNames='Aloo Paratha,Paneer Paratha,Gobi Paratha,Roti,Chapati,Naan,Kulcha,Puri,Bhatura,Thepla,Dosa,Masala Dosa,Idli,Vada,Uttapam,Upma,Poha,Dhokla,Khandvi,Handvo,Pav Bhaji,Vada Pav,Samosa,Kachori, pakora,Aloo Tikki,Chole Bhature,Chole,Rajma,Dal Tadka,Dal Fry,Dal Makhani,Moong Dal,Masoor Dal,Sambar,Rasam,Kadhi,Palak Paneer,Paneer Butter Masala,Shahi Paneer,Kadai Paneer,Matar Paneer,Paneer Tikka,Malai Kofta,Aloo Gobi,Aloo Matar,Bhindi Masala,Baingan Bharta,Dum Aloo,Jeera Aloo,Mixed Vegetable,Vegetable Korma,Chana Masala,Chana Dal,Khichdi,Vegetable Pulao,Jeera Rice,Lemon Rice,Curd Rice,Tamarind Rice,Vegetable Biryani,Chicken Biryani,Egg Biryani,Chicken Curry,Butter Chicken,Tandoori Chicken,Egg Curry,Fish Curry,Mutton Curry,Momos,Noodles,Fried Rice,Manchurian,Spring Roll,Sandwich,Burger,Pizza,Salad,Curd,Raita,Chutney,Achar,Gulab Jamun,Jalebi,Rasgulla,Rasmalai,Kheer,Halwa,Gajar Halwa,Besan Ladoo,Motichoor Ladoo,Barfi,Peda,Milk,Tea,Coffee,Lassi,Buttermilk,Fresh Fruit,Banana,Apple'.split(',').map(x=>x.trim());

const tidyFoodName = name => String(name??'').trim().toLowerCase().replace(/\s+/g,' ');
const presetNames = new Set([...foodNames,'Veg biryani','Grilled veggie sandwiches','Fresh sourdough loaf','Market-fresh bananas','Mixed garden greens','Chocolate muffins'].map(tidyFoodName));
const lightPortions = new Set('Roti,Chapati,Naan,Kulcha,Puri,Bhatura,Thepla,Idli,Vada,Dhokla,Khandvi,Samosa,Kachori,pakora,Aloo Tikki,Momos,Spring Roll,Gulab Jamun,Jalebi,Rasgulla,Barfi,Peda,Besan Ladoo,Motichoor Ladoo,Chocolate muffins'.split(',').map(tidyFoodName));
const drinks = new Set('Milk,Tea,Coffee,Lassi,Buttermilk'.split(',').map(tidyFoodName));

export function listedFoodGrams(listing) {
  if (!listing) return null;
  const name=tidyFoodName(listing.title);
  const unit=listing.unit||'servings';
  let gramsPerUnit;
  if (unit==='kg'||unit==='g') gramsPerUnit=unit==='kg'?1000:1;
  else if (drinks.has(name)&&(unit==='litres'||unit==='ml')) gramsPerUnit=unit==='litres'?1000:1;
  else if (presetNames.has(name)&&['servings','pieces'].includes(unit)){
    gramsPerUnit=lightPortions.has(name)?65:listing.category==='Bakery'?100:listing.category==='Produce'?150:drinks.has(name)?200:250;
  }else return null;
  const grams=Math.round(Number(listing.servings)*gramsPerUnit);
  return grams >= 1 && grams <= maxFoodGrams ? grams : null;
}

function collectedFoodGrams(food,actual=food?.impactGrams){
  if(food?.status!=='collected'||!Object.hasOwn(landfillFactors,food.category))return null;
  return Number.isInteger(actual)&&actual>=1&&actual<=maxFoodGrams?actual:listedFoodGrams(food);
}

function addCollectedFood(totals,food,grams){
  totals.pickups++;
  totals.foodGrams+=grams;
  totals.co2eMg+=landfillImpactMg(food.category,grams);
}

const emptyImpact=()=>({pickups:0,foodGrams:0,co2eMg:0});

export function pickupImpact(listings,requests,uid){
  const foods=new Map(listings.map(item=>[item.id,item]));
  const tracked=new Set();
  const totals=emptyImpact();
  if(!uid)return totals;
  for(const request of requests){
    if(request.owner!==uid||request.buyer===uid||request.status!=='collected'||tracked.has(request.listing))continue;
    const food=foods.get(request.listing);
    if(food?.owner!==uid)continue;
    const grams=collectedFoodGrams(food,request.impactGrams);
    if(!grams)continue;
    tracked.add(request.listing);
    addCollectedFood(totals,food,grams);
  }
  return totals;
}

export function rankPickupImpact(listings,profiles){
  const entries=new Map();
  for(const food of listings){
    const grams=collectedFoodGrams(food);
    if(!grams||!food.owner)continue;
    const row=entries.get(food.owner)||{id:food.owner,...emptyImpact()};
    if(!row.name||food.createdAt>row.nameDate){
      row.name=food.providerName||'Swap Eat member';
      row.nameDate=food.createdAt;
    }
    addCollectedFood(row,food,grams);
    entries.set(food.owner,row);
  }
  for(const person of profiles){
    entries.set(person.id,{...emptyImpact(),...entries.get(person.id),...person});
  }
  return [...entries.values()].sort((a,b)=>b.co2eMg-a.co2eMg||a.name.localeCompare(b.name)||a.id.localeCompare(b.id)).slice(0,50);
}

export function landfillImpactMg(category, grams) {
  const factor = Object.hasOwn(landfillFactors, category) ? landfillFactors[category] : 0;
  if (!factor || !Number.isInteger(grams) || grams < 1 || grams > maxFoodGrams)
    throw new Error('Enter the food weight between 1 g and 10,000 kg.');
  return grams * factor;
}
