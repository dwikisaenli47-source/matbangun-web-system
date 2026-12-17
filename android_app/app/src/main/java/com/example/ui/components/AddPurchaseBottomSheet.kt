package com.example.ui.components

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.MonetizationOn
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
import com.example.data.local.entity.DailyNeedEntity
import com.example.ui.MaterialViewModel
import com.example.ui.theme.RoyalBlue
import com.example.ui.theme.SoftBlueContainer
import com.example.ui.theme.TextPrimary
import com.example.ui.theme.TextSecondary

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AddPurchaseBottomSheet(
    onDismiss: () -> Unit,
    onSave: (
        name: String,
        brand: String,
        unitPrice: Double,
        quantity: Double,
        unit: String,
        purpose: String,
        category: String,
        buyerName: String,
        storeName: String
    ) -> Unit,
    categories: List<String>,
    prefillNeed: DailyNeedEntity? = null,
    modifier: Modifier = Modifier
) {
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)

    var name by remember { mutableStateOf(prefillNeed?.itemName ?: "") }
    var brand by remember { mutableStateOf("") }
    var quantityStr by remember {
        mutableStateOf(
            if (prefillNeed != null) {
                if (prefillNeed.requestedQty % 1.0 == 0.0) prefillNeed.requestedQty.toInt().toString()
                else prefillNeed.requestedQty.toString()
            } else "1"
        )
    }
    var unit by remember { mutableStateOf(prefillNeed?.unit ?: "Sak") }
    var unitPriceStr by remember { mutableStateOf("") }
    var purpose by remember { mutableStateOf(prefillNeed?.purpose ?: "") }
    var selectedCategory by remember {
        mutableStateOf(
            if (prefillNeed != null && prefillNeed.category.isNotBlank()) prefillNeed.category
            else "Struktur & Cor"
        )
    }
    var buyerName by remember { mutableStateOf(prefillNeed?.requestedBy ?: "Mandor") }
    var storeName by remember { mutableStateOf("TB Langganan") }
    var errorMessage by remember { mutableStateOf<String?>(null) }

    val commonUnits = listOf("Sak", "Batang", "Truk", "Kubik (m³)", "Dus", "Pail (20L)", "Kg", "Lembar", "Meter", "Pcs", "Roll")

    val unitPrice = unitPriceStr.toDoubleOrNull() ?: 0.0
    val quantity = quantityStr.toDoubleOrNull() ?: 0.0
    val totalCalculated = unitPrice * quantity

    // Sharp opposite high-contrast text color on bright container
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
        unfocusedPlaceholderColor = Color(0xFF94A3B8),
        focusedPrefixColor = RoyalBlue,
        unfocusedPrefixColor = RoyalBlue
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
            // Header
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = if (prefillNeed != null) "Beli Kebutuhan Lapangan" else "Catat Pembelian Material",
                        style = MaterialTheme.typography.titleLarge.copy(
                            fontWeight = FontWeight.Bold,
                            color = TextPrimary,
                            fontSize = 20.sp
                        )
                    )
                    Text(
                        text = "Data struk & pembelanjaan tukang/mandor",
                        style = MaterialTheme.typography.bodySmall.copy(color = TextSecondary)
                    )
                }
                IconButton(
                    onClick = onDismiss,
                    modifier = Modifier.testTag("close_add_purchase_button")
                ) {
                    Icon(
                        imageVector = Icons.Default.Close,
                        contentDescription = "Tutup",
                        tint = TextSecondary
                    )
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            // 1. Nama Barang
            Text(
                text = "1. Apa Barangnya? (Nama Material) *",
                fontWeight = FontWeight.SemiBold,
                fontSize = 13.sp,
                color = TextPrimary
            )
            Spacer(modifier = Modifier.height(4.dp))
            OutlinedTextField(
                value = name,
                onValueChange = {
                    name = it
                    errorMessage = null
                },
                placeholder = { Text("Contoh: Semen Gresik / Besi Ulir 10mm") },
                singleLine = true,
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("input_material_name"),
                shape = RoundedCornerShape(14.dp),
                colors = inputColors
            )

            Spacer(modifier = Modifier.height(14.dp))

            // 2. Merk
            Text(
                text = "2. Apa Merk / Brand-nya? *",
                fontWeight = FontWeight.SemiBold,
                fontSize = 13.sp,
                color = TextPrimary
            )
            Spacer(modifier = Modifier.height(4.dp))
            OutlinedTextField(
                value = brand,
                onValueChange = { brand = it },
                placeholder = { Text("Contoh: Tiga Roda / Holcim / Krakatau Steel / Dulux") },
                singleLine = true,
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("input_material_brand"),
                shape = RoundedCornerShape(14.dp),
                colors = inputColors
            )

            Spacer(modifier = Modifier.height(14.dp))

            // 3. Jumlah & Satuan
            Text(
                text = "3. Berapa Banyak Barangnya? (Jumlah & Satuan) *",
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
                    placeholder = { Text("10") },
                    singleLine = true,
                    modifier = Modifier
                        .weight(0.45f)
                        .testTag("input_material_quantity"),
                    shape = RoundedCornerShape(14.dp),
                    colors = inputColors
                )

                OutlinedTextField(
                    value = unit,
                    onValueChange = { unit = it },
                    placeholder = { Text("Satuan (Sak/Batang)") },
                    singleLine = true,
                    modifier = Modifier
                        .weight(0.55f)
                        .testTag("input_material_unit"),
                    shape = RoundedCornerShape(14.dp),
                    colors = inputColors
                )
            }

            // Quick Unit chips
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
                        shape = RoundedCornerShape(12.dp),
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

            // 4. Harga Satuan & Total
            Text(
                text = "4. Berapa Harganya? (Harga Satuan) *",
                fontWeight = FontWeight.SemiBold,
                fontSize = 13.sp,
                color = TextPrimary
            )
            Spacer(modifier = Modifier.height(4.dp))
            OutlinedTextField(
                value = unitPriceStr,
                onValueChange = { unitPriceStr = it },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                placeholder = { Text("Contoh: 65000 (tanpa titik)") },
                prefix = { Text("Rp ", fontWeight = FontWeight.Bold, color = RoyalBlue) },
                singleLine = true,
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("input_material_unit_price"),
                shape = RoundedCornerShape(14.dp),
                colors = inputColors
            )

            // Total Price Preview Banner
            if (totalCalculated > 0) {
                Spacer(modifier = Modifier.height(8.dp))
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = SoftBlueContainer,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier.padding(14.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(
                                imageVector = Icons.Default.MonetizationOn,
                                contentDescription = null,
                                tint = RoyalBlue
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                text = "Total Pembelian:",
                                fontWeight = FontWeight.Medium,
                                fontSize = 13.sp,
                                color = TextPrimary
                            )
                        }
                        Text(
                            text = MaterialViewModel.formatRupiah(totalCalculated),
                            fontWeight = FontWeight.Bold,
                            fontSize = 16.sp,
                            color = RoyalBlue
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(14.dp))

            // 5. Untuk Apa Barangnya
            Text(
                text = "5. Untuk Apa Barangnya? (Peruntukan Pekerjaan) *",
                fontWeight = FontWeight.SemiBold,
                fontSize = 13.sp,
                color = TextPrimary
            )
            Spacer(modifier = Modifier.height(4.dp))
            OutlinedTextField(
                value = purpose,
                onValueChange = { purpose = it },
                placeholder = { Text("Contoh: Cor dak lantai 2 / Pasang dinding bata / Instalasi lampu") },
                singleLine = false,
                maxLines = 2,
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("input_material_purpose"),
                shape = RoundedCornerShape(14.dp),
                colors = inputColors
            )

            Spacer(modifier = Modifier.height(14.dp))

            // Kategori
            Text(
                text = "Kategori Material:",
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

            // Info Pembeli & Toko
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "Dibeli Oleh:",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Medium,
                        color = TextSecondary
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    OutlinedTextField(
                        value = buyerName,
                        onValueChange = { buyerName = it },
                        placeholder = { Text("Mandor / Tukang") },
                        singleLine = true,
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("input_material_buyer"),
                        shape = RoundedCornerShape(12.dp),
                        colors = inputColors
                    )
                }

                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "Toko Bangunan:",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Medium,
                        color = TextSecondary
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    OutlinedTextField(
                        value = storeName,
                        onValueChange = { storeName = it },
                        placeholder = { Text("TB Makmur") },
                        singleLine = true,
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("input_material_store"),
                        shape = RoundedCornerShape(12.dp),
                        colors = inputColors
                    )
                }
            }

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

            // Submit Button
            Button(
                onClick = {
                    if (name.isBlank()) {
                        errorMessage = "Nama barang wajib diisi!"
                        return@Button
                    }
                    if (quantity <= 0.0) {
                        errorMessage = "Jumlah barang harus lebih dari 0!"
                        return@Button
                    }
                    if (unitPrice <= 0.0) {
                        errorMessage = "Harga barang harus diisi!"
                        return@Button
                    }
                    if (purpose.isBlank()) {
                        errorMessage = "Untuk apa barangnya wajib diisi!"
                        return@Button
                    }

                    onSave(
                        name,
                        brand.ifBlank { "-" },
                        unitPrice,
                        quantity,
                        unit.ifBlank { "Pcs" },
                        purpose,
                        selectedCategory,
                        buyerName,
                        storeName
                    )
                },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp)
                    .testTag("submit_purchase_button"),
                shape = RoundedCornerShape(16.dp),
                colors = ButtonDefaults.buttonColors(containerColor = RoyalBlue)
            ) {
                Text(
                    text = "Simpan Data Pembelian",
                    fontWeight = FontWeight.Bold,
                    fontSize = 15.sp,
                    color = Color.White
                )
            }
        }
    }
}
