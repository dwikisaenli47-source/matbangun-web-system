package com.example.ui.components

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.local.entity.PurchasedMaterialEntity
import com.example.ui.MaterialViewModel
import com.example.ui.theme.RoyalBlue
import com.example.ui.theme.SoftBlueContainer
import com.example.ui.theme.TextPrimary
import com.example.ui.theme.TextSecondary

data class CategoryExpense(
    val category: String,
    val totalAmount: Double,
    val count: Int
)

@Composable
fun UsageBarChart(
    purchases: List<PurchasedMaterialEntity>,
    modifier: Modifier = Modifier
) {
    val categoryList = listOf(
        "Struktur",
        "Dinding",
        "Cat",
        "Pipa",
        "Atap",
        "Alat"
    )

    val expenseMap = categoryList.map { shortCat ->
        val fullMatch = when (shortCat) {
            "Struktur" -> "Struktur & Cor"
            "Dinding" -> "Dinding & Bata"
            "Cat" -> "Finishing & Cat"
            "Pipa" -> "Instalasi & Pipa"
            "Atap" -> "Atap & Plafon"
            else -> "Alat Kerja"
        }
        val items = purchases.filter { it.category.equals(fullMatch, ignoreCase = true) }
        CategoryExpense(
            category = shortCat,
            totalAmount = items.sumOf { it.totalPrice },
            count = items.size
        )
    }

    val maxExpense = expenseMap.maxOfOrNull { it.totalAmount }?.takeIf { it > 0 } ?: 1.0

    var selectedIndex by remember {
        mutableIntStateOf(expenseMap.indexOfMaxOrFirst())
    }

    Card(
        modifier = modifier
            .fillMaxWidth()
            .testTag("usage_bar_chart_card"),
        shape = RoundedCornerShape(26.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(20.dp)
        ) {
            // Header
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Pengeluaran Per Kategori",
                    style = MaterialTheme.typography.titleMedium.copy(
                        fontWeight = FontWeight.Bold,
                        color = TextPrimary,
                        fontSize = 16.sp
                    )
                )

                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = SoftBlueContainer
                ) {
                    Text(
                        text = "Grafik Belanja",
                        style = MaterialTheme.typography.labelSmall.copy(
                            color = RoyalBlue,
                            fontWeight = FontWeight.Bold
                        ),
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.height(20.dp))

            // Active bar badge preview (like 350 kwh in image)
            val selectedItem = expenseMap.getOrNull(selectedIndex) ?: expenseMap.first()
            Box(
                modifier = Modifier.fillMaxWidth(),
                contentAlignment = Alignment.Center
            ) {
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = RoyalBlue,
                    shadowElevation = 2.dp
                ) {
                    Text(
                        text = "${selectedItem.category}: ${MaterialViewModel.formatRupiah(selectedItem.totalAmount)} (${selectedItem.count} item)",
                        color = Color.White,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 6.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.height(18.dp))

            // The Vertical Bars (matching the exact aesthetic from the screenshot)
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(140.dp)
                    .padding(horizontal = 10.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.Bottom
            ) {
                expenseMap.forEachIndexed { index, item ->
                    val isSelected = index == selectedIndex
                    val fraction = if (maxExpense > 0) (item.totalAmount / maxExpense).toFloat().coerceIn(0.12f, 1f) else 0.12f

                    val animatedHeight by animateFloatAsState(
                        targetValue = fraction,
                        animationSpec = tween(durationMillis = 600),
                        label = "bar_height"
                    )

                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Bottom,
                        modifier = Modifier
                            .weight(1f)
                            .fillMaxHeight()
                            .clickable { selectedIndex = index }
                    ) {
                        Box(
                            modifier = Modifier
                                .width(if (isSelected) 28.dp else 22.dp)
                                .fillMaxHeight(animatedHeight)
                                .clip(RoundedCornerShape(topStart = 10.dp, topEnd = 10.dp, bottomStart = 6.dp, bottomEnd = 6.dp))
                                .background(if (isSelected) RoyalBlue else Color(0xFFE2E9F6))
                        )

                        Spacer(modifier = Modifier.height(8.dp))

                        Text(
                            text = item.category,
                            fontSize = 11.sp,
                            fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
                            color = if (isSelected) RoyalBlue else TextSecondary,
                            textAlign = TextAlign.Center,
                            maxLines = 1
                        )
                    }
                }
            }
        }
    }
}

private fun List<CategoryExpense>.indexOfMaxOrFirst(): Int {
    if (isEmpty()) return 0
    var maxIdx = 0
    var maxVal = get(0).totalAmount
    for (i in indices) {
        if (get(i).totalAmount > maxVal) {
            maxVal = get(i).totalAmount
            maxIdx = i
        }
    }
    return maxIdx
}
