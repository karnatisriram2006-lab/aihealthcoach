import { useState, useEffect } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { useAuth } from '../contexts/AuthContext';
import { supabase, HomeRemedy } from '../lib/supabase';
import { toast } from 'react-toastify';
import { Leaf, Search, Bookmark, Share2 } from 'lucide-react';

export function Remedies() {
  const { profile } = useAuth();
  const [remedies, setRemedies] = useState<HomeRemedy[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchRemedies();
    if (profile) fetchBookmarks();
  }, [profile]);

  const fetchRemedies = async () => {
    const { data, error } = await supabase
      .from('home_remedies')
      .select('*')
      .order('symptom', { ascending: true });

    if (error) {
      console.error('Error fetching remedies:', error);
      return;
    }

    setRemedies(data || []);
  };

  const fetchBookmarks = async () => {
    if (!profile) return;

    const { data, error } = await supabase
      .from('remedy_bookmarks')
      .select('remedy_id')
      .eq('user_id', profile.id);

    if (error) {
      console.error('Error fetching bookmarks:', error);
      return;
    }

    setBookmarkedIds(new Set(data.map(b => b.remedy_id)));
  };

  const toggleBookmark = async (remedyId: string) => {
    if (!profile) {
      toast.error('Please login to bookmark remedies');
      return;
    }

    const isBookmarked = bookmarkedIds.has(remedyId);

    if (isBookmarked) {
      const { error } = await supabase
        .from('remedy_bookmarks')
        .delete()
        .eq('user_id', profile.id)
        .eq('remedy_id', remedyId);

      if (error) {
        console.error('Error removing bookmark:', error);
        return;
      }

      setBookmarkedIds(prev => {
        const next = new Set(prev);
        next.delete(remedyId);
        return next;
      });
      toast.success('Bookmark removed');
    } else {
      const { error } = await supabase
        .from('remedy_bookmarks')
        .insert({
          user_id: profile.id,
          remedy_id: remedyId
        });

      if (error) {
        console.error('Error adding bookmark:', error);
        return;
      }

      setBookmarkedIds(prev => new Set(prev).add(remedyId));
      toast.success('Remedy bookmarked!');
    }
  };

  const shareRemedy = (remedy: HomeRemedy) => {
    const text = `${remedy.title}\n\n${remedy.remedy}`;
    navigator.clipboard.writeText(text);
    toast.success('Remedy copied to clipboard!');
  };

  const filteredRemedies = remedies.filter(r =>
    r.symptom.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.remedy.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Home Remedies</h1>
          <p className="text-gray-600">Natural solutions for common health issues</p>
        </div>

        <Card>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search symptoms or remedies..."
              className="pl-12"
            />
          </div>
        </Card>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRemedies.map((remedy) => (
            <Card key={remedy.id} gradient>
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                  <Leaf className="w-6 h-6 text-white" />
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => toggleBookmark(remedy.id)}
                    className={`p-2 rounded-lg transition-colors ${
                      bookmarkedIds.has(remedy.id)
                        ? 'bg-yellow-100 text-yellow-600'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" fill={bookmarkedIds.has(remedy.id) ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    onClick={() => shareRemedy(remedy)}
                    className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <span className="inline-block px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold mb-3">
                {remedy.symptom}
              </span>

              <h3 className="text-xl font-bold text-gray-900 mb-3">{remedy.title}</h3>
              <p className="text-gray-600 mb-4">{remedy.remedy}</p>

              {remedy.tags && remedy.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {remedy.tags.slice(0, 3).map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>

        {filteredRemedies.length === 0 && (
          <Card className="text-center py-12">
            <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No remedies found</h3>
            <p className="text-gray-600">Try searching with different keywords</p>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
