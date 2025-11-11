import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DollarSign, Heart, CreditCard } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { User } from "@shared/schema";

const stripeKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY;
if (!stripeKey) {
  console.error('Missing VITE_STRIPE_PUBLIC_KEY environment variable');
}
const stripePromise = stripeKey ? loadStripe(stripeKey) : null;

type TipModalProps = {
  open: boolean;
  onClose: () => void;
  creator: User | null;
};

const PRESET_AMOUNTS = [5, 10, 25, 50];

export function TipModal({ open, onClose, creator }: TipModalProps) {
  if (!stripePromise) {
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Payment Unavailable</DialogTitle>
            <DialogDescription>
              Stripe is not configured. Please contact support.
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Elements stripe={stripePromise}>
      <TipModalContent open={open} onClose={onClose} creator={creator} />
    </Elements>
  );
}

function TipModalContent({ open, onClose, creator }: TipModalProps) {
  const [amount, setAmount] = useState<number>(10);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [message, setMessage] = useState("");
  const [showCustom, setShowCustom] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const { toast } = useToast();
  const stripe = useStripe();
  const elements = useElements();

  const tipMutation = useMutation({
    mutationFn: async () => {
      if (!stripe || !elements) {
        throw new Error("Stripe not initialized");
      }

      const tipAmount = showCustom ? parseFloat(customAmount) : amount;
      if (!tipAmount || tipAmount <= 0) {
        throw new Error("Invalid amount");
      }

      // Create payment intent on backend
      const response = await apiRequest("POST", "/api/tips/create", {
        toUserId: creator?.id,
        amount: Math.round(tipAmount * 100), // Convert to cents
        message,
      });
      const { clientSecret } = await response.json();

      if (!clientSecret) {
        throw new Error("Failed to create payment intent");
      }

      // Confirm payment with Stripe
      const cardElement = elements.getElement(CardElement);
      if (!cardElement) {
        throw new Error("Card element not found");
      }

      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
        },
      });

      if (error) {
        throw new Error(error.message || "Payment failed");
      }

      return paymentIntent;
    },
    onSuccess: () => {
      toast({
        title: "Tip Sent!",
        description: `You tipped ${creator?.firstName} $${showCustom ? customAmount : amount}`,
      });
      onClose();
      setAmount(10);
      setCustomAmount("");
      setMessage("");
      setShowCustom(false);
      setShowPayment(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleContinue = () => {
    const tipAmount = showCustom ? parseFloat(customAmount) : amount;
    if (!tipAmount || tipAmount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid tip amount",
        variant: "destructive",
      });
      return;
    }
    setShowPayment(true);
  };

  const handleTip = async (e: React.FormEvent) => {
    e.preventDefault();
    tipMutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md" data-testid="modal-tip">
        <DialogHeader>
          <DialogTitle className="font-display flex items-center gap-2">
            <Heart className="w-5 h-5 text-accent" fill="currentColor" />
            Tip {creator?.firstName}
          </DialogTitle>
          <DialogDescription>
            Show your appreciation for their amazing work
          </DialogDescription>
        </DialogHeader>

        {!showPayment ? (
          <div className="space-y-6 py-4">
            {/* Preset Amounts */}
            {!showCustom && (
              <div>
                <Label className="text-sm font-accent font-medium mb-3 block">
                  Select Amount
                </Label>
                <div className="grid grid-cols-4 gap-2">
                  {PRESET_AMOUNTS.map((preset) => (
                    <Button
                      key={preset}
                      variant={amount === preset ? "default" : "outline"}
                      className={amount === preset ? "bg-accent hover:bg-accent/90" : ""}
                      onClick={() => setAmount(preset)}
                      data-testid={`button-preset-${preset}`}
                    >
                      ${preset}
                    </Button>
                  ))}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full mt-2"
                  onClick={() => setShowCustom(true)}
                  data-testid="button-custom-amount"
                >
                  Enter Custom Amount
                </Button>
              </div>
            )}

            {/* Custom Amount */}
            {showCustom && (
              <div>
                <Label htmlFor="custom-amount" className="text-sm font-accent font-medium mb-2 block">
                  Custom Amount
                </Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="custom-amount"
                    type="number"
                    min="1"
                    step="0.01"
                    placeholder="0.00"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    className="pl-10"
                    data-testid="input-custom-amount"
                  />
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full mt-2"
                  onClick={() => {
                    setShowCustom(false);
                    setCustomAmount("");
                  }}
                  data-testid="button-preset-amounts"
                >
                  Back to Preset Amounts
                </Button>
              </div>
            )}

            {/* Message */}
            <div>
              <Label htmlFor="message" className="text-sm font-accent font-medium mb-2 block">
                Add a Message (Optional)
              </Label>
              <Textarea
                id="message"
                placeholder="Let them know what you loved about their work..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                data-testid="textarea-message"
              />
            </div>

            {/* Summary */}
            <div className="bg-muted rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Tip Amount</span>
                <span className="font-accent font-semibold">
                  ${showCustom ? customAmount || '0.00' : amount.toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Processing Fee</span>
                <span className="text-sm text-muted-foreground">Included</span>
              </div>
            </div>

            {/* Continue to Payment */}
            <Button
              className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-accent font-semibold"
              onClick={handleContinue}
              data-testid="button-continue-payment"
            >
              Continue to Payment
            </Button>
          </div>
        ) : (
          <form onSubmit={handleTip} className="space-y-6 py-4">
            {/* Payment Details */}
            <div>
              <Label className="text-sm font-accent font-medium mb-3 block flex items-center gap-2">
                <CreditCard className="w-4 h-4" />
                Payment Details
              </Label>
              <div className="border border-border rounded-lg p-3 bg-background">
                <CardElement
                  options={{
                    style: {
                      base: {
                        fontSize: '16px',
                        color: 'hsl(var(--foreground))',
                        '::placeholder': {
                          color: 'hsl(var(--muted-foreground))',
                        },
                      },
                    },
                  }}
                />
              </div>
            </div>

            {/* Payment Summary */}
            <div className="bg-muted rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Tipping</span>
                <span className="font-accent">{creator?.firstName} {creator?.lastName}</span>
              </div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Amount</span>
                <span className="font-accent font-semibold text-lg">
                  ${showCustom ? parseFloat(customAmount || '0').toFixed(2) : amount.toFixed(2)}
                </span>
              </div>
              {message && (
                <div className="mt-2 pt-2 border-t border-border/50">
                  <p className="text-xs text-muted-foreground mb-1">Your message:</p>
                  <p className="text-sm italic">"{message}"</p>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowPayment(false)}
                className="flex-1"
                data-testid="button-back"
              >
                Back
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground font-accent font-semibold"
                disabled={!stripe || tipMutation.isPending}
                data-testid="button-send-tip"
              >
                {tipMutation.isPending ? "Processing..." : "Send Tip"}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
