import seaborn as sns
import matplotlib.pyplot as plt

# 1. Data Setup
categories = ['Electronics', 'Clothing', 'Home Décor', 'Groceries']
sales = [25000, 15000, 5000, 40000]

# 2. Strategic Palette: Green for growth, Blue for leader, Grey for others
custom_palette = ['#2ecc71', '#bdc3c7', '#bdc3c7', '#3498db']

# 3. Generate Visual
plt.figure(figsize=(10, 6))
ax = sns.barplot(x=categories, y=sales, palette=custom_palette)

# 4. Labels and Title
plt.title('Monthly Revenue Analysis: Performance vs. Trend Potential', fontsize=14)
plt.xlabel('Category', fontsize=12)
plt.ylabel('Total Revenue ($)', fontsize=12)

# 5. Storytelling Annotations
# Electronics (Index 0)
ax.text(0, 26000, "TOP GROWTH ↑", ha='center', fontweight='bold', color='#2ecc71')
# Groceries (Index 3)
ax.text(3, 41000, "PRIMARY DRIVER (Volatile)", ha='center', fontweight='bold', color='#3498db')

plt.show()
