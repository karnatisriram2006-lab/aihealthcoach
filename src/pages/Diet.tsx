import { useState, useEffect } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { useAuth } from '../contexts/AuthContext';
import { supabase, DietPlan } from '../lib/supabase';
import { toast } from 'react-toastify';
import { Utensils, Coffee, Sun, Moon as MoonIcon, Apple, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

export function Diet() {
  const { profile } = useAuth();
  const [dietPlans, setDietPlans] = useState<DietPlan[]>([]);
  const [currentPlan, setCurrentPlan] = useState<DietPlan | null>(null);
  const [generating, setGenerating] = useState(false);
  const [formData, setFormData] = useState({
    planType: 'veg',
    height: profile?.height?.toString() || '',
    weight: profile?.weight?.toString() || '',
    goal: 'maintain'
  });

  useEffect(() => {
    fetchDietPlans();
  }, [profile]);

  const fetchDietPlans = async () => {
    if (!profile) return;

    const { data, error } = await supabase
      .from('diet_plans')
      .select('*')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching diet plans:', error);
      return;
    }

    setDietPlans(data || []);
    if (data && data.length > 0) {
      setCurrentPlan(data[0]);
    }
  };

  const generateMealPlan = async () => {
    if (!profile) {
      toast.error('Please login first');
      return;
    }

    if (!formData.height || !formData.weight) {
      toast.error('Please enter your height and weight');
      return;
    }

    setGenerating(true);

    const height = parseFloat(formData.height);
    const weight = parseFloat(formData.weight);
    const bmr = 10 * weight + 6.25 * height - 5 * (profile.age || 30) + (profile.gender === 'male' ? 5 : -161);
    let targetCalories = Math.round(bmr * 1.5);

    if (formData.goal === 'lose') targetCalories -= 500;
    if (formData.goal === 'gain') targetCalories += 500;

    const mealPlans = {
      veg: {
        breakfast: {
          items: ['Oatmeal with berries', 'Whole wheat toast with avocado', 'Green smoothie', 'Greek yogurt'],
          calories: Math.round(targetCalories * 0.25)
        },
        lunch: {
          items: ['Brown rice with mixed vegetables', 'Quinoa salad', 'Lentil soup with bread', 'Veggie wrap'],
          calories: Math.round(targetCalories * 0.35)
        },
        dinner: {
          items: ['Grilled tofu with broccoli', 'Vegetable curry with rice', 'Stuffed bell peppers', 'Chickpea pasta'],
          calories: Math.round(targetCalories * 0.30)
        },
        snacks: {
          items: ['Mixed nuts', 'Fruit salad', 'Hummus with veggies', 'Protein bar'],
          calories: Math.round(targetCalories * 0.10)
        }
      },
      'non-veg': {
        breakfast: {
          items: ['Scrambled eggs with toast', 'Protein pancakes', 'Chicken sausage with fruit', 'Egg white omelette'],
          calories: Math.round(targetCalories * 0.25)
        },
        lunch: {
          items: ['Grilled chicken breast with rice', 'Tuna salad sandwich', 'Chicken stir-fry', 'Turkey wrap'],
          calories: Math.round(targetCalories * 0.35)
        },
        dinner: {
          items: ['Baked salmon with vegetables', 'Lean beef with quinoa', 'Grilled chicken with sweet potato', 'Fish tacos'],
          calories: Math.round(targetCalories * 0.30)
        },
        snacks: {
          items: ['Boiled eggs', 'Protein shake', 'Greek yogurt', 'Turkey slices'],
          calories: Math.round(targetCalories * 0.10)
        }
      },
      vegan: {
        breakfast: {
          items: ['Chia pudding with fruits', 'Smoothie bowl', 'Whole grain toast with nut butter', 'Overnight oats'],
          calories: Math.round(targetCalories * 0.25)
        },
        lunch: {
          items: ['Buddha bowl with tempeh', 'Vegan burrito bowl', 'Lentil curry with rice', 'Falafel wrap'],
          calories: Math.round(targetCalories * 0.35)
        },
        dinner: {
          items: ['Tofu stir-fry with noodles', 'Black bean burger', 'Vegan pasta primavera', 'Stuffed mushrooms'],
          calories: Math.round(targetCalories * 0.30)
        },
        snacks: {
          items: ['Trail mix', 'Almond butter with apple', 'Roasted chickpeas', 'Energy balls'],
          calories: Math.round(targetCalories * 0.10)
        }
      }
    };

    const selectedPlan = mealPlans[formData.planType as keyof typeof mealPlans];

    try {
      await new Promise(resolve => setTimeout(resolve, 2000));

      const { data, error } = await supabase
        .from('diet_plans')
        .insert({
          user_id: profile.id,
          plan_type: formData.planType,
          breakfast: selectedPlan.breakfast,
          lunch: selectedPlan.lunch,
          dinner: selectedPlan.dinner,
          snacks: selectedPlan.snacks,
          total_calories: targetCalories,
          is_active: true
        })
        .select()
        .single();

      if (error) throw error;

      toast.success('Diet plan generated successfully! 🎉');
      setCurrentPlan(data);
      fetchDietPlans();
    } catch (error) {
      console.error('Error generating diet plan:', error);
      toast.error('Failed to generate diet plan');
    } finally {
      setGenerating(false);
    }
  };

  const MealCard = ({ icon: Icon, title, meal, gradient }: { icon: typeof Coffee; title: string; meal: { items: string[]; calories: number }; gradient: string }) => (
    <Card gradient>
      <div className={`w-12 h-12 bg-gradient-to-br ${gradient} rounded-xl flex items-center justify-center mb-4`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-600 mb-4">{meal.calories} calories</p>
      <ul className="space-y-2">
        {meal.items.map((item, idx) => (
          <li key={idx} className="text-gray-700 flex items-start">
            <span className="text-green-500 mr-2">•</span>
            {item}
          </li>
        ))}
      </ul>
    </Card>
  );

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Diet Planner</h1>
          <p className="text-gray-600">Get personalized meal plans based on your goals</p>
        </div>

        <Card>
          <h3 className="text-xl font-bold text-gray-900 mb-6">Generate New Diet Plan</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Diet Type
              </label>
              <select
                value={formData.planType}
                onChange={(e) => setFormData({ ...formData, planType: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="veg">Vegetarian</option>
                <option value="non-veg">Non-Vegetarian</option>
                <option value="vegan">Vegan</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Height (cm)
              </label>
              <Input
                type="number"
                value={formData.height}
                onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                placeholder="170"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Weight (kg)
              </label>
              <Input
                type="number"
                value={formData.weight}
                onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                placeholder="70"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Goal
              </label>
              <select
                value={formData.goal}
                onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="lose">Lose Weight</option>
                <option value="maintain">Maintain Weight</option>
                <option value="gain">Gain Weight</option>
              </select>
            </div>
          </div>

          <Button
            onClick={generateMealPlan}
            disabled={generating}
            className="mt-6"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            {generating ? 'Generating...' : 'Generate Plan'}
          </Button>
        </Card>

        {currentPlan && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <Card className="bg-gradient-to-r from-blue-600 to-green-600 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold mb-2">Your Active Diet Plan</h3>
                  <p className="text-blue-100">
                    {currentPlan.plan_type.charAt(0).toUpperCase() + currentPlan.plan_type.slice(1)} • {currentPlan.total_calories} calories/day
                  </p>
                </div>
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
                  <Utensils className="w-8 h-8" />
                </div>
              </div>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              <MealCard
                icon={Coffee}
                title="Breakfast"
                meal={currentPlan.breakfast as { items: string[]; calories: number }}
                gradient="from-yellow-500 to-orange-500"
              />
              <MealCard
                icon={Sun}
                title="Lunch"
                meal={currentPlan.lunch as { items: string[]; calories: number }}
                gradient="from-orange-500 to-red-500"
              />
              <MealCard
                icon={MoonIcon}
                title="Dinner"
                meal={currentPlan.dinner as { items: string[]; calories: number }}
                gradient="from-blue-500 to-indigo-500"
              />
              <MealCard
                icon={Apple}
                title="Snacks"
                meal={currentPlan.snacks as { items: string[]; calories: number }}
                gradient="from-green-500 to-emerald-500"
              />
            </div>
          </motion.div>
        )}

        {!currentPlan && (
          <Card className="text-center py-12">
            <Utensils className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Active Diet Plan</h3>
            <p className="text-gray-600">Generate your first personalized meal plan to get started!</p>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
