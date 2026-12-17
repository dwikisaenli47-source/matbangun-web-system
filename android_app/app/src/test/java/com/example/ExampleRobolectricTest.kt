package com.example

import android.app.Application
import android.content.Context
import androidx.test.core.app.ApplicationProvider
import com.example.data.local.entity.DailyNeedEntity
import com.example.data.local.entity.PurchasedMaterialEntity
import com.example.ui.MaterialViewModel
import com.example.ui.UserRole
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36])
class ExampleRobolectricTest {

  @Test
  fun `read string from context`() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val appName = context.getString(R.string.app_name)
    assertEquals("MatBangun", appName)
  }

  @Test
  fun `verify purchased material calculation`() {
    val material = PurchasedMaterialEntity(
      name = "Semen Tiga Roda",
      brand = "Tiga Roda",
      unitPrice = 68000.0,
      quantity = 25.0,
      unit = "Sak",
      totalPrice = 68000.0 * 25.0,
      purpose = "Cor Balok Lantai 2",
      category = "Struktur & Cor"
    )
    assertEquals(1700000.0, material.totalPrice, 0.01)
    val rupiah = MaterialViewModel.formatRupiah(material.totalPrice)
    assertTrue(rupiah.contains("1.700.000"))
  }

  @Test
  fun `verify daily need urgency and status`() {
    val need = DailyNeedEntity(
      itemName = "Paku 7cm",
      requestedQty = 5.0,
      unit = "Kg",
      purpose = "Bekisting Cor Kolom",
      urgency = "Mendesak",
      category = "Alat Kerja"
    )
    assertEquals("Mendesak", need.urgency)
    assertEquals("Dibutuhkan", need.status)
  }

  @Test
  fun `verify role selection and admin password verification`() {
    val app = ApplicationProvider.getApplicationContext<Application>()
    val viewModel = MaterialViewModel(app)

    // Initial state must be NONE (asks user on app launch)
    assertEquals(UserRole.NONE, viewModel.currentRole.value)

    // Test Mandor selection
    viewModel.selectMandorRole()
    assertEquals(UserRole.MANDOR, viewModel.currentRole.value)

    // Test logout back to selection
    viewModel.logoutToRoleSelection()
    assertEquals(UserRole.NONE, viewModel.currentRole.value)

    // Test wrong admin password
    val wrongResult = viewModel.submitAdminPassword("wrongpass")
    assertFalse(wrongResult)
    assertEquals(UserRole.NONE, viewModel.currentRole.value)

    // Test correct admin password (admin123)
    val correctResult = viewModel.submitAdminPassword("admin123")
    assertTrue(correctResult)
    assertEquals(UserRole.ADMIN, viewModel.currentRole.value)
  }
}
