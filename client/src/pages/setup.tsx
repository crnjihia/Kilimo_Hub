import { useState } from "react";
import { useLocation } from "wouter";
import { Sprout, Loader2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth-context";
import { FARM_SIZES, COMMON_CROPS } from "@shared/schema";

export default function SetupPage() {
  const [, setLocation] = useLocation();
  const { user, updateProfile } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [farmSize, setFarmSize] = useState<string>("");
  const [selectedCrops, setSelectedCrops] = useState<string[]>([]);

  const toggleCrop = (crop: string) => {
    setSelectedCrops(prev =>
      prev.includes(crop)
        ? prev.filter(c => c !== crop)
        : [...prev, crop]
    );
  };

  const handleSubmit = async () => {
    if (!farmSize) {
      toast({
        title: "Please select farm size",
        description: "This helps us provide better recommendations.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      updateProfile({
        farmSize,
        primaryCrops: selectedCrops.length > 0 ? selectedCrops : null,
      });
      toast({
        title: "Profile updated!",
        description: "Your farm profile has been saved.",
      });
      setLocation("/dashboard");
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkip = () => {
    setLocation("/dashboard");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/10 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <Card>
          <CardHeader className="text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 mx-auto mb-4">
              <Sprout className="w-7 h-7 text-primary" />
            </div>
            <CardTitle className="text-2xl">Set Up Your Farm</CardTitle>
            <CardDescription>Tell us about your farm to get personalized recommendations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Farm Size */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Farm Size</label>
              <Select value={farmSize} onValueChange={setFarmSize}>
                <SelectTrigger data-testid="select-farm-size">
                  <SelectValue placeholder="Select your farm size" />
                </SelectTrigger>
                <SelectContent>
                  {FARM_SIZES.map(size => (
                    <SelectItem key={size} value={size}>
                      {size}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Primary Crops */}
            <div className="space-y-3">
              <label className="text-sm font-medium">Primary Crops (Select all that apply)</label>
              <div className="flex flex-wrap gap-2">
                {COMMON_CROPS.map(crop => (
                  <Badge
                    key={crop}
                    variant={selectedCrops.includes(crop) ? "default" : "outline"}
                    className="cursor-pointer capitalize px-3 py-1.5 text-sm"
                    onClick={() => toggleCrop(crop)}
                    data-testid={`badge-crop-${crop}`}
                  >
                    {selectedCrops.includes(crop) && (
                      <Check className="w-3 h-3 mr-1" />
                    )}
                    {crop}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <Button 
                onClick={handleSubmit} 
                className="flex-1"
                disabled={isLoading}
                data-testid="button-save-setup"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save & Continue"
                )}
              </Button>
              <Button 
                variant="outline" 
                onClick={handleSkip}
                className="flex-1"
                data-testid="button-skip-setup"
              >
                Skip for now
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
