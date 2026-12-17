package com.example.ui.screens

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.widget.Toast
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Assessment
import androidx.compose.material.icons.filled.Share
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.MaterialViewModel
import com.example.ui.components.UsageBarChart
import com.example.ui.theme.BackgroundSlate
import com.example.ui.theme.RoyalBlue
import com.example.ui.theme.SoftBlueContainer
import com.example.ui.theme.TextPrimary
import com.example.ui.theme.TextSecondary

@Composable
fun AnalyticsScreen(
    viewModel: MaterialViewModel,
    modifier: Modifier = Modifier
) {
    val purchases by viewModel.allPurchases.collectAsState()
    val dailyNeeds by viewModel.allDailyNeeds.collectAsState()
    val totalExpense by viewModel.totalExpense.collectAsState()
    val context = LocalContext.current

    var selectedPeriod by remember { mutableStateOf("Bulan Ini") }
    val periods = listOf("Hari Ini", "Minggu Ini", "Bulan Ini")

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .background(BackgroundSlate),
        contentPadding = PaddingValues(horizontal = 20.dp, vertical = 16.dp)
    ) {
        // Header
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = "Statistik & Pengeluaran",
                        style = MaterialTheme.typography.titleLarge.copy(
                            fontWeight = FontWeight.Bold,
                            color = TextPrimary,
                            fontSize = 20.sp
                        )
                    )
                    Text(
                        text = "Analisis biaya material pembangunan rumah",
                        style = MaterialTheme.typography.bodySmall.copy(color = TextSecondary)
                    )
                }

                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = SoftBlueContainer
                ) {
                    Icon(
                        imageVector = Icons.Default.Assessment,
                        contentDescription = null,
                        tint = RoyalBlue,
                        modifier = Modifier
                            .padding(8.dp)
                            .size(20.dp)
                    )
                }
            }
            Spacer(modifier = Modifier.height(16.dp))
        }

        // Pill Switcher matching the screenshot (Today, Week, Month)
        item {
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = Color.White,
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(4.dp),
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    periods.forEach { period ->
                        val isSelected = selectedPeriod == period
                        Surface(
                            onClick = { selectedPeriod = period },
                            shape = RoundedCornerShape(16.dp),
                            color = if (isSelected) SoftBlueContainer else Color.Transparent,
                            modifier = Modifier
                                .weight(1f)
                                .testTag("period_tab_$period")
                        ) {
                            Text(
                                text = period,
                                fontSize = 13.sp,
                                fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
                                color = if (isSelected) RoyalBlue else TextSecondary,
                                modifier = Modifier.padding(vertical = 10.dp),
                                textAlign = androidx.compose.ui.text.style.TextAlign.Center
                            )
                        }
                    }
                }
            }
            Spacer(modifier = Modifier.height(16.dp))
        }

        // Vertical Bar Chart
        item {
            UsageBarChart(purchases = purchases)
            Spacer(modifier = Modifier.height(16.dp))
        }

        // 2 Bottom Metric Cards (matching Electricity Cost & Usage cards)
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Card(
                    modifier = Modifier.weight(1f),
                    shape = RoundedCornerShape(20.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Text(
                            text = "Total Biaya Material",
                            style = MaterialTheme.typography.labelSmall.copy(color = TextSecondary)
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = MaterialViewModel.formatRupiah(totalExpense),
                            style = MaterialTheme.typography.titleMedium.copy(
                                fontWeight = FontWeight.Bold,
                                color = RoyalBlue,
                                fontSize = 16.sp
                            )
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = "Rata-rata: ${MaterialViewModel.formatRupiah(if (purchases.isNotEmpty()) totalExpense / purchases.size else 0.0)}",
                            style = MaterialTheme.typography.bodySmall.copy(
                                color = TextSecondary,
                                fontSize = 10.sp
                            )
                        )
                    }
                }

                Card(
                    modifier = Modifier.weight(1f),
                    shape = RoundedCornerShape(20.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Text(
                            text = "Kebutuhan Terpenuhi",
                            style = MaterialTheme.typography.labelSmall.copy(color = TextSecondary)
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        val completedNeeds = dailyNeeds.count { it.status.contains("Selesai", ignoreCase = true) }
                        Text(
                            text = "$completedNeeds / ${dailyNeeds.size} Item",
                            style = MaterialTheme.typography.titleMedium.copy(
                                fontWeight = FontWeight.Bold,
                                color = TextPrimary,
                                fontSize = 16.sp
                            )
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        val percent = if (dailyNeeds.isNotEmpty()) (completedNeeds * 100 / dailyNeeds.size) else 100
                        Text(
                            text = "$percent% Terpenuhi di Lapangan",
                            style = MaterialTheme.typography.bodySmall.copy(
                                color = RoyalBlue,
                                fontSize = 10.sp,
                                fontWeight = FontWeight.SemiBold
                            )
                        )
                    }
                }
            }
            Spacer(modifier = Modifier.height(20.dp))
        }

        // WhatsApp Export / Share Button
        item {
            Button(
                onClick = {
                    val reportText = buildString {
                        appendLine("📋 *REKAP PENGELUARAN MATERIAL RUMAH*")
                        appendLine("📅 Tanggal: ${MaterialViewModel.formatDate(System.currentTimeMillis())}")
                        appendLine("💰 *Total Pengeluaran: ${MaterialViewModel.formatRupiah(totalExpense)}* (${purchases.size} Transaksi)")
                        appendLine()
                        appendLine("📦 *Daftar Pembelian Terbaru:*")
                        purchases.take(10).forEachIndexed { i, p ->
                            appendLine("${i + 1}. ${p.name} (${p.brand})")
                            val qtyText = if (p.quantity % 1.0 == 0.0) p.quantity.toInt().toString() else p.quantity.toString()
                            appendLine("   • Jml: $qtyText ${p.unit} | Biaya: ${MaterialViewModel.formatRupiah(p.totalPrice)}")
                            appendLine("   • Untuk: ${p.purpose} (${p.buyerName})")
                        }
                        if (dailyNeeds.isNotEmpty()) {
                            appendLine()
                            appendLine("⚠️ *Kebutuhan Hari Ini:*")
                            dailyNeeds.filter { it.status != "Selesai / Diterima" }.forEach { n ->
                                val qtyText = if (n.requestedQty % 1.0 == 0.0) n.requestedQty.toInt().toString() else n.requestedQty.toString()
                                appendLine("   • [${n.urgency}] ${n.itemName} - $qtyText ${n.unit} (${n.purpose})")
                            }
                        }
                    }

                    val clipboard = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                    val clip = ClipData.newPlainText("Rekap Material Rumah", reportText)
                    clipboard.setPrimaryClip(clip)
                    Toast.makeText(context, "Laporan disalin ke clipboard! Siap dikirim ke WhatsApp mandor/pemilik", Toast.LENGTH_LONG).show()
                },
                shape = RoundedCornerShape(16.dp),
                colors = ButtonDefaults.buttonColors(containerColor = RoyalBlue),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp)
                    .testTag("copy_report_whatsapp_button")
            ) {
                Icon(
                    imageVector = Icons.Default.Share,
                    contentDescription = null,
                    tint = Color.White,
                    modifier = Modifier.size(18.dp)
                )
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = "Salin Rekap Laporan (WhatsApp)",
                    fontWeight = FontWeight.Bold,
                    fontSize = 14.sp,
                    color = Color.White
                )
            }
            Spacer(modifier = Modifier.height(80.dp))
        }
    }
}
