import { useState, useEffect } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { Card } from '../components/Card';
import { supabase, ExerciseTip } from '../lib/supabase';
import { Dumbbell, Clock, TrendingUp } from 'lucide-react';

export function Exercise() {
  const [exercises, setExercises] = useState<ExerciseTip[]>([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchExercises();
  }, []);

  const fetchExercises = async () => {
    const { data, error } = await supabase
      .from('exercise_tips')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching exercises:', error);
      return;
    }

    setExercises(data || []);
  };

  const filteredExercises = filter === 'all'
    ? exercises
    : exercises.filter(e => e.difficulty.toLowerCase() === filter);

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Exercise & Health Tips</h1>
          <p className="text-gray-600">Discover workouts and wellness tips tailored for you</p>
        </div>

        <div className="flex space-x-4">
          {['all', 'beginner', 'intermediate', 'advanced'].map((level) => (
            <button
              key={level}
              onClick={() => setFilter(level)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                filter === level
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {level.charAt(0).toUpperCase() + level.slice(1)}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredExercises.map((exercise) => (
            <Card key={exercise.id} gradient>
              <div className="w-full h-48 bg-gradient-to-br from-blue-500 to-green-500 rounded-lg mb-4 flex items-center justify-center">
                <Dumbbell className="w-16 h-16 text-white" />
              </div>

              <div className="flex items-center justify-between mb-2">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  exercise.difficulty === 'Beginner' ? 'bg-green-100 text-green-700' :
                  exercise.difficulty === 'Intermediate' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {exercise.difficulty}
                </span>
                <span className="text-sm text-gray-600 flex items-center">
                  <Clock className="w-4 h-4 mr-1" />
                  {exercise.duration_minutes} min
                </span>
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-2">{exercise.title}</h3>
              <p className="text-gray-600 mb-4">{exercise.description}</p>

              <div className="flex items-center text-sm text-gray-500">
                <TrendingUp className="w-4 h-4 mr-1" />
                {exercise.category}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
