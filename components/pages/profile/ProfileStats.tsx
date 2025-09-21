import { Card } from "@/components/ui/card";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { Award, Calendar, FileText } from "lucide-react-native";
import React from "react";

export interface ProfileStatsProps {
  patientsCount?: number;
  consultationsCount?: number;
  reportsCount?: number;
}

export const ProfileStats: React.FC<ProfileStatsProps> = ({
  patientsCount = 156,
  consultationsCount = 2340,
  reportsCount = 89,
}) => {
  const stats = [
    {
      icon: Award,
      value: patientsCount,
      label: "Patients soignés",
      color: "text-primary-c_light",
      bgColor: "bg-primary-c_light/10",
    },
    {
      icon: Calendar,
      value: consultationsCount.toLocaleString(),
      label: "Consultations",
      color: "text-secondary-c",
      bgColor: "bg-secondary-c/10",
    },
    {
      icon: FileText,
      value: reportsCount,
      label: "Rapports",
      color: "text-warning-500",
      bgColor: "bg-warning-500/10",
    },
  ];

  return (
    <HStack space="md">
      {stats.map((stat, index) => {
        const IconComponent = stat.icon;
        return (
          <Card key={index} className="flex-1 p-4 bg-background-secondary rounded-xl">
            <VStack space="sm" className="items-center">
              <Card className={`p-3 rounded-xl ${stat.bgColor}`}>
                <IconComponent size={24} className={stat.color} />
              </Card>
              <Text className="text-xl font-bold text-typography-primary">
                {stat.value}
              </Text>
              <Text className="text-xs text-typography-primary_light text-center">
                {stat.label}
              </Text>
            </VStack>
          </Card>
        );
      })}
    </HStack>
  );
};
