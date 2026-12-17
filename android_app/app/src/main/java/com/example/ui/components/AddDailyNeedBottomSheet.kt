package com.example.ui.components

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.theme.AccentOrange
import com.example.ui.theme.AccentOrangeBg
import com.example.ui.theme.AccentRed
import com.example.ui.theme.AccentRedBg
import com.example.ui.theme.RoyalBlue
import com.example.ui.theme.SoftBlueContainer
import com.example.ui.theme.TextPrimary
import com.example.ui.theme.TextSecondary

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AddDailyNeedBottomSheet(
    onDismiss: () -> Unit,
    onSave: (
        itemName: String,
        requestedQty: Double,
        unit: String,
        purpose: String,
        urgency: String,
        category: String,
        requestedBy: String,
        notes: String
    ) -> Unit,
    categories: List<String>,
    modifier: Modifier = Modifier
) {
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)

    var itemName by remember { mutableStateOf("") }
    var quantityStr by remember { mutableStateOf("1") }
    var unit by remember { mutableStateOf("Sak") }
    var purpose by remember { mutableStateOf("") }
    var urgency by remember { mutableStateOf("Hari ini") }
    var selectedCategory by remember { mutableStateOf("Struktur & Cor") }
    var requestedBy by remember { mutableStateOf("Mandor") }
    var notes by remember { mutableStateOf("") }
    var errorMessage by remember { mutableStateOf<String?>(null) }

    val commonUnits = listOf("Sak", "Kg", "Batang", "Lembar", "Pcs", "Roll", "Truk", "Dus", "Liter")
    val urgencies = listOf("Mendesak", "Hari ini", "Besok")

    // High contrast input text color opposite of white container
    val inputColors = OutlinedTextFieldDefaults.colors(
        focusedTextColor = Color(0xFF0F172A),
        unfocusedTextColor = Color(0xFF0F172A),
        focusedContainerColor = Color(0xFFF8FAFC),
        unfocusedContainerColor = Color(0xFFF8FAFC),
        focusedBorderColor = RoyalBlue,
        unfocusedBorderColor = Color(0xFFCBD5E1),
        cursorColor = RoyalBlue,
        focusedLabelColor = RoyalBlue,
        unfocusedLabelColor = Color(0xFF64748B),
        focusedPlaceholderColor = Color(0xFF94A3B8),
        unfocusedPlaceholderColor = Color(0xFF94A3B8)
    )

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
        shape = RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp),
        containerColor = Color.White,
        modifier = modifier
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 24.dp)
                .padding(bottom = 32.dp)
                .verticalScroll(rememberScrollState())
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = "Kebutuhan Material Hari Ini",
                        style = MaterialTheme.typography.titleLarge.copy(
                            fontWeight = FontWeight.Bold,
                            color = TextPrimary,
                            fontSize = 20.sp
                        )
                    )
                    Text(
                        text = "Ajukan barang yang mendesak untuk dibeli hari ini",
                        style = MaterialTheme.typography.bodySmall.copy(color = TextSecondary)
                    )
                }
                IconButton(
                    onClick = onDismiss,
                    modifier = Modifier.testTag("close_add_need_button")
                ) {
                    Icon(
                        imageVector = Icons.Default.Close,
                        contentDescription = "Tutup",
                        tint = TextSecondary
                    )
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            // Tingkat Urgensi Selector
            Text(
                text = "Tingkat Urgensi:",
                fontWeight = FontWeight.SemiBold,
                fontSize = 13.sp,
                color = TextPrimary
            )
            Spacer(modifier = Modifier.height(6.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                urgencies.forEach { urg ->
                    val isSelected = urgency == urg
                    val (bgColor, textColor) = when (urg) {
                        "Mendesak" -> if (isSelected) Pair(AccentRed, Color.White) else Pair(AccentRedBg, AccentRed)
                        "Hari ini" -> if (isSelected) Pair(AccentOrange, Color.White) else Pair(AccentOrangeBg, AccentOrange)
                        else -> if (isSelected) Pair(RoyalBlue, Color.White) else Pair(SoftBlueContainer, RoyalBlue)
                    }

                    Surface(
                        onClick = { urgency = urg },
                        shape = RoundedCornerShape(12.dp),
                        color = bgColor,
                        modifier = Modifier
                            .weight(1f)
                            .testTag("urgency_chip_$urg")
                    ) {
                        Text(
                            text = urg,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold,
                            color = textColor,
                            modifier = Modifier.padding(vertical = 10.dp, horizontal = 4.dp),
                            textAlign = androidx.compose.ui.text.style.TextAlign.Center
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(14.dp))

            // Barang yang dibutuhkan
            Text(
                text = "Nama Barang Yang Dibutuhkan *",
                fontWeight = FontWeight.SemiBold,
                fontSize = 13.sp,
                color = TextPrimary
            )
            Spacer(modifier = Modifier.height(4.dp))
            OutlinedTextField(
                value = itemName,
                onValueChange = {
                    itemName = it
                    errorMessage = null
                },
                placeholder = { Text("Contoh: Paku 7cm / Semen Instan / Benang Tukang") },
                singleLine = true,
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("input_need_item_name"),
                shape = RoundedCornerShape(14.dp),
                colors = inputColors
            )

            Spacer(modifier = Modifier.height(14.dp))

            // Jumlah & Satuan
            Text(
                text = "Jumlah & Satuan *",
                fontWeight = FontWeight.SemiBold,
                fontSize = 13.sp,
                color = TextPrimary
            )
            Spacer(modifier = Modifier.height(4.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                OutlinedTextField(
                    value = quantityStr,
                    onValueChange = { quantityStr = it },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                    placeholder = { Text("5") },
                    singleLine = true,
                    modifier = Modifier
                        .weight(0.4f)
                        .testTag("input_need_quantity"),
                    shape = RoundedCornerShape(14.dp),
                    colors = inputColors
                )

                OutlinedTextField(
                    value = unit,
                    onValueChange = { unit = it },
                    placeholder = { Text("Satuan (Kg/Sak)") },
                    singleLine = true,
                    modifier = Modifier
                        .weight(0.6f)
                        .testTag("input_need_unit"),
                    shape = RoundedCornerShape(14.dp),
                    colors = inputColors
                )
            }

            // Quick units
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState())
                    .padding(vertical = 6.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                commonUnits.forEach { u ->
                    Surface(
                        onClick = { unit = u },
                        shape = RoundedCornerShape(10.dp),
                        color = if (unit.equals(u, ignoreCase = true)) RoyalBlue else SoftBlueContainer
                    ) {
                        Text(
                            text = u,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Medium,
                            color = if (unit.equals(u, ignoreCase = true)) Color.White else RoyalBlue,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(14.dp))

            // Untuk Pekerjaan Apa
            Text(
                text = "Untuk Pekerjaan Apa? (Peruntukan) *",
                fontWeight = FontWeight.SemiBold,
                fontSize = 13.sp,
                color = TextPrimary
            )
            Spacer(modifier = Modifier.height(4.dp))
            OutlinedTextField(
                value = purpose,
                onValueChange = { purpose = it },
                placeholder = { Text("Contoh: Pemasangan hebel lantai 1 / Pasang begel cor") },
                singleLine = false,
                maxLines = 2,
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("input_need_purpose"),
                shape = RoundedCornerShape(14.dp),
                colors = inputColors
            )

            Spacer(modifier = Modifier.height(14.dp))

            // Kategori
            Text(
                text = "Kategori:",
                fontWeight = FontWeight.SemiBold,
                fontSize = 13.sp,
                color = TextPrimary
            )
            Spacer(modifier = Modifier.height(6.dp))
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                categories.filter { it != "Semua" }.forEach { cat ->
                    Surface(
                        onClick = { selectedCategory = cat },
                        shape = RoundedCornerShape(12.dp),
                        color = if (selectedCategory == cat) RoyalBlue else Color(0xFFF1F5F9)
                    ) {
                        Text(
                            text = cat,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Medium,
                            color = if (selectedCategory == cat) Color.White else TextPrimary,
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(14.dp))

            // Diajukan Oleh & Catatan
            Text(
                text = "Diajukan Oleh (Tukang/Mandor):",
                fontWeight = FontWeight.SemiBold,
                fontSize = 13.sp,
                color = TextPrimary
            )
            Spacer(modifier = Modifier.height(4.dp))
            OutlinedTextField(
                value = requestedBy,
                onValueChange = { requestedBy = it },
                placeholder = { Text("Contoh: Mandor / Tukang Kayu") },
                singleLine = true,
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("input_need_requester"),
                shape = RoundedCornerShape(14.dp),
                colors = inputColors
            )

            Spacer(modifier = Modifier.height(14.dp))

            Text(
                text = "Catatan Tambahan (Opsional):",
                fontWeight = FontWeight.SemiBold,
                fontSize = 13.sp,
                color = TextPrimary
            )
            Spacer(modifier = Modifier.height(4.dp))
            OutlinedTextField(
                value = notes,
                onValueChange = { notes = it },
                placeholder = { Text("Contoh: Tolong dibeli sebelum jam 12 siang") },
                singleLine = false,
                maxLines = 2,
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("input_need_notes"),
                shape = RoundedCornerShape(14.dp),
                colors = inputColors
            )

            errorMessage?.let { err ->
                Spacer(modifier = Modifier.height(10.dp))
                Text(
                    text = err,
                    color = Color.Red,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.SemiBold
                )
            }

            Spacer(modifier = Modifier.height(24.dp))

            Button(
                onClick = {
                    val qty = quantityStr.toDoubleOrNull() ?: 0.0
                    if (itemName.isBlank()) {
                        errorMessage = "Nama barang yang dibutuhkan wajib diisi!"
                        return@Button
                    }
                    if (qty <= 0.0) {
                        errorMessage = "Jumlah barang harus lebih dari 0!"
                        return@Button
                    }
                    if (purpose.isBlank()) {
                        errorMessage = "Peruntukan pekerjaan wajib diisi!"
                        return@Button
                    }

                    onSave(
                        itemName,
                        qty,
                        unit.ifBlank { "Pcs" },
                        purpose,
                        urgency,
                        selectedCategory,
                        requestedBy,
                        notes
                    )
                },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp)
                    .testTag("submit_need_button"),
                shape = RoundedCornerShape(16.dp),
                colors = ButtonDefaults.buttonColors(containerColor = RoyalBlue)
            ) {
                Text(
                    text = "Ajukan Kebutuhan Hari Ini",
                    fontWeight = FontWeight.Bold,
                    fontSize = 15.sp,
                    color = Color.White
                )
            }
        }
    }
}
