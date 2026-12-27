import { useEffect, useState, FormEvent } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Star, MessageSquarePlus, Loader2 } from "lucide-react";

type Review = {
  id: string;
  author_name: string;
  rating: number;
  comment: string;
  created_at: string;
};

interface StayReviewsProps {
  stayId: string;
  stayName: string;
}

const StayReviews = ({ stayId, stayName }: StayReviewsProps) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [authorName, setAuthorName] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setLoading(true);
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }
    (async () => {
      const { data, error: err } = await supabase
        .from("stay_reviews")
        .select("id, author_name, rating, comment, created_at")
        .eq("stay_id", stayId)
        .order("created_at", { ascending: false });
      if (err) {
        console.error(err);
      } else if (data) {
        setReviews(data as Review[]);
      }
      setLoading(false);
    })();
  }, [stayId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (rating < 1) {
      setError("Elige una valoración de 1 a 5 estrellas.");
      return;
    }
    setSubmitting(true);
    const { error: err } = await supabase.from("stay_reviews").insert({
      stay_id: stayId,
      author_name: authorName.trim() || "Viajero anónimo",
      rating,
      comment: comment.trim(),
    });
    setSubmitting(false);
    if (err) {
      console.error(err);
      setError("No se pudo publicar tu valoración. Inténtalo de nuevo.");
      return;
    }
    setSubmitted(true);
    setRating(0);
    setComment("");
    const { data } = await supabase
      .from("stay_reviews")
      .select("id, author_name, rating, comment, created_at")
      .eq("stay_id", stayId)
      .order("created_at", { ascending: false });
    if (data) setReviews(data as Review[]);
  };

  const avg = reviews.length > 0 ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : null;

  return (
    <div className="mt-2">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-editorial text-2xl text-foreground">Valoraciones</h3>
        {avg !== null && (
          <div className="flex items-center gap-1.5">
            <Star size={16} className="text-gold fill-gold" />
            <span className="font-semibold text-foreground">{avg.toFixed(1)}</span>
            <span className="text-sm text-muted-foreground">({reviews.length})</span>
          </div>
        )}
      </div>

      {submitted && (
        <p className="mb-4 text-sm text-green-500 bg-green-500/10 rounded-lg p-2.5">
          Gracias, tu valoración de {stayName} ya es pública.
        </p>
      )}

      <form onSubmit={handleSubmit} className="glass rounded-2xl p-5 space-y-4 mb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="review-name" className="text-sm font-medium">Tu nombre</label>
            <Input
              id="review-name"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Viajero anónimo"
              className="bg-background/50"
              maxLength={60}
            />
          </div>
          <div className="space-y-1.5">
            <span className="text-sm font-medium">Tu valoración</span>
            <div className="flex items-center gap-1 h-9">
              {[1, 2, 3, 4, 5].map((star) => (
                <button key={star} type="button" onClick={() => setRating(star)} aria-label={`${star} estrellas`}>
                  <Star
                    size={22}
                    className={star <= rating ? "text-gold fill-gold" : "text-muted-foreground"}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="review-comment" className="text-sm font-medium">Tu comentario</label>
          <Textarea
            id="review-comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Cuenta cómo fue tu estancia..."
            rows={3}
            maxLength={600}
            required
            className="bg-background/50"
          />
        </div>
        {error && <p className="text-sm text-red-500 bg-red-500/10 rounded-lg p-2.5">{error}</p>}
        <Button type="submit" className="neon-glow rounded-xl" disabled={submitting}>
          {submitting ? <Loader2 size={16} className="animate-spin" /> : <MessageSquarePlus size={16} className="mr-2" />}
          Publicar valoración
        </Button>
      </form>

      {loading ? (
        <p className="text-sm text-muted-foreground">Cargando valoraciones...</p>
      ) : reviews.length === 0 ? (
        <p className="text-sm text-muted-foreground">Todavía no hay valoraciones para este alojamiento. ¡Sé el primero!</p>
      ) : (
        <div className="space-y-4">
          {reviews.map((r) => (
            <div key={r.id} className="glass rounded-xl p-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-medium text-foreground text-sm">{r.author_name}</span>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} size={12} className={star <= r.rating ? "text-gold fill-gold" : "text-muted-foreground/40"} />
                  ))}
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">{r.comment}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StayReviews;
