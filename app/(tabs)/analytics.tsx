import React from 'react';
import { View, Text, ScrollView, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSplitStore } from '@/lib/store';
import { useFocusEffect } from 'expo-router';
import { PieChart, BarChart } from 'react-native-gifted-charts';
import { ThemeToggle } from '@/components/ThemeToggle';
import { TrendingUp, PieChart as PieIcon, Calendar } from 'lucide-react-native';

const screenWidth = Dimensions.get('window').width;

export default function AnalyticsScreen() {
  const { expenses, fetchAllExpenses } = useSplitStore();

  useFocusEffect(
    React.useCallback(() => {
      fetchAllExpenses();
    }, [])
  );

  // Spending by Category logic
  const categoryData: { [key: string]: number } = {};
  expenses.forEach(exp => {
    categoryData[exp.category] = (categoryData[exp.category] || 0) + exp.amount;
  });

  const pieData = Object.entries(categoryData).map(([name, amount], index) => ({
    value: amount,
    text: name,
    color: ['#0d9488', '#0ea5e9', '#6366f1', '#8b5cf6', '#d946ef', '#f43f5e'][index % 6],
  }));

  // Spending Trend logic (Monthly)
  const monthlyData: { [key: string]: number } = {};
  expenses.forEach(exp => {
    const month = new Date(exp.date).toLocaleString('default', { month: 'short' });
    monthlyData[month] = (monthlyData[month] || 0) + exp.amount;
  });

  const barData = Object.entries(monthlyData).map(([label, value]) => ({
    value,
    label,
    frontColor: '#0d9488',
  }));

  const totalSpent = expenses.reduce((acc, exp) => acc + exp.amount, 0);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="px-6 py-4 flex-row items-center justify-between border-b border-border">
        <View>
          <Text className="text-2xl font-bold text-foreground">Analytics</Text>
          <Text className="text-sm text-muted-foreground">Stats and insights</Text>
        </View>
        <ThemeToggle />
      </View>

      <ScrollView className="flex-1 p-6" contentContainerStyle={{ paddingBottom: 128 }}>
        {/* Summary Card */}
        <View className="bg-primary/10 rounded-3xl p-6 mb-6 border border-primary/20">
          <View className="flex-row items-center gap-3 mb-2">
            <TrendingUp size={20} className="text-primary" />
            <Text className="text-primary font-bold">Total Spending</Text>
          </View>
          <Text className="text-foreground text-4xl font-bold">₹{totalSpent.toFixed(2)}</Text>
          <Text className="text-muted-foreground text-sm mt-2">Across {expenses.length} expenses</Text>
        </View>

        {/* Spending by Category */}
        <View className="bg-card rounded-3xl p-6 mb-6 border border-border shadow-sm">
          <View className="flex-row items-center gap-3 mb-6">
            <View className="bg-sky-500/10 p-2 rounded-xl">
               <PieIcon size={20} className="text-sky-500" />
            </View>
            <Text className="text-foreground text-xl font-bold">By Category</Text>
          </View>
          
          <View className="items-center">
            {pieData.length > 0 ? (
              <PieChart
                data={pieData}
                donut
                radius={100}
                innerRadius={60}
                showText
                textColor="white"
                textSize={10}
                focusOnPress
              />
            ) : (
              <View className="py-10">
                <Text className="text-muted-foreground italic">No category data available</Text>
              </View>
            )}
          </View>

          {/* Legend */}
          <View className="flex-row flex-wrap gap-4 mt-8">
            {pieData.map((item, index) => (
              <View key={index} className="flex-row items-center gap-2">
                <View style={{ width: 12, height: 12, borderRadius: 4, backgroundColor: item.color }} />
                <Text className="text-foreground text-xs">{item.text}: ₹{item.value.toFixed(0)}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Spending Trend */}
        <View className="bg-card rounded-3xl p-6 mb-6 border border-border shadow-sm">
          <View className="flex-row items-center gap-3 mb-6">
            <View className="bg-emerald-500/10 p-2 rounded-xl">
               <Calendar size={20} className="text-emerald-500" />
            </View>
            <Text className="text-foreground text-xl font-bold">Monthly Trend</Text>
          </View>

          <View style={{ paddingRight: 20 }}>
            {barData.length > 0 ? (
              <BarChart
                data={barData}
                barWidth={35}
                noOfSections={4}
                barBorderRadius={8}
                frontColor="#0d9488"
                yAxisThickness={0}
                xAxisThickness={1}
                xAxisColor="#e7e5e4"
                yAxisTextStyle={{ color: '#78716c', fontSize: 10 }}
                xAxisLabelTextStyle={{ color: '#78716c', fontSize: 10 }}
                hideRules
              />
            ) : (
              <View className="py-10 items-center">
                <Text className="text-muted-foreground italic">No trend data available</Text>
              </View>
            )}
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}
