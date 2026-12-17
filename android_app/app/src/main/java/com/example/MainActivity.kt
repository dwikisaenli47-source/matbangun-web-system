package com.example

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.slideOutVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Assessment
import androidx.compose.material.icons.filled.Assignment
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.outlined.Assessment
import androidx.compose.material.icons.outlined.Assignment
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.FloatingActionButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.MaterialViewModel
import com.example.ui.UserRole
import com.example.ui.components.AddDailyNeedBottomSheet
import com.example.ui.components.AddPurchaseBottomSheet
import com.example.ui.components.AdminPasswordDialog
import com.example.ui.components.MaterialDetailDialog
import com.example.ui.screens.AnalyticsScreen
import com.example.ui.screens.DailyNeedsScreen
import com.example.ui.screens.HomeScreen
import com.example.ui.screens.RoleSelectionScreen
import com.example.ui.theme.BackgroundSlate
import com.example.ui.theme.MyApplicationTheme
import com.example.ui.theme.RoyalBlue
import com.example.ui.theme.SoftBlueContainer
import com.example.ui.theme.TextSecondary

class MainActivity : ComponentActivity() {
    private val viewModel: MaterialViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            MyApplicationTheme {
                MainAppScreen(viewModel = viewModel)
            }
        }
    }
}

@Composable
fun MainAppScreen(viewModel: MaterialViewModel) {
    val currentRole by viewModel.currentRole.collectAsState()
    val showAdminPasswordDialog by viewModel.showAdminPasswordDialog.collectAsState()
    val adminPasswordError by viewModel.adminPasswordError.collectAsState()
    val feedbackMessage by viewModel.userFeedbackMessage.collectAsState()

    val snackbarHostState = remember { SnackbarHostState() }

    LaunchedEffect(feedbackMessage) {
        feedbackMessage?.let { msg ->
            snackbarHostState.showSnackbar(msg)
            viewModel.clearFeedbackMessage()
        }
    }

    // Smooth transition between Role Selection and Main Dashboard
    AnimatedContent(
        targetState = currentRole,
        transitionSpec = {
            if (targetState != UserRole.NONE) {
                (slideInVertically(animationSpec = tween(400)) { it / 3 } + fadeIn(animationSpec = tween(400)))
                    .togetherWith(slideOutVertically(animationSpec = tween(300)) { -it / 3 } + fadeOut(animationSpec = tween(300)))
            } else {
                (slideInVertically(animationSpec = tween(400)) { -it / 3 } + fadeIn(animationSpec = tween(400)))
                    .togetherWith(slideOutVertically(animationSpec = tween(300)) { it / 3 } + fadeOut(animationSpec = tween(300)))
            }
        },
        label = "role_smooth_transition"
    ) { role ->
        when (role) {
            UserRole.NONE -> {
                RoleSelectionScreen(
                    onSelectMandor = { viewModel.selectMandorRole() },
                    onSelectAdmin = { viewModel.openAdminLoginDialog() }
                )
            }
            UserRole.MANDOR, UserRole.ADMIN -> {
                MainDashboard(
                    viewModel = viewModel,
                    userRole = role,
                    snackbarHostState = snackbarHostState
                )
            }
        }
    }

    // Admin Password Dialog
    if (showAdminPasswordDialog) {
        AdminPasswordDialog(
            errorMessage = adminPasswordError,
            onDismiss = { viewModel.closeAdminLoginDialog() },
            onSubmit = { password ->
                viewModel.submitAdminPassword(password)
            }
        )
    }
}

@Composable
fun MainDashboard(
    viewModel: MaterialViewModel,
    userRole: UserRole,
    snackbarHostState: SnackbarHostState
) {
    val currentNavIndex by viewModel.currentNavIndex.collectAsState()
    val showAddPurchaseSheet by viewModel.showAddPurchaseSheet.collectAsState()
    val showAddNeedSheet by viewModel.showAddNeedSheet.collectAsState()
    val selectedPurchaseDetail by viewModel.selectedPurchaseDetail.collectAsState()
    val needToConvert by viewModel.needToConvert.collectAsState()
    val dailyNeeds by viewModel.allDailyNeeds.collectAsState()

    val pendingNeedsCount = dailyNeeds.count { it.status == "Dibutuhkan" }
    val isMandor = userRole == UserRole.MANDOR

    Scaffold(
        modifier = Modifier.fillMaxSize(),
        containerColor = BackgroundSlate,
        snackbarHost = { SnackbarHost(snackbarHostState) },
        floatingActionButton = {
            if (currentNavIndex == 1) {
                FloatingActionButton(
                    onClick = { viewModel.openAddNeedSheet() },
                    shape = CircleShape,
                    containerColor = RoyalBlue,
                    contentColor = Color.White,
                    elevation = FloatingActionButtonDefaults.elevation(defaultElevation = 4.dp),
                    modifier = Modifier.testTag("fab_add_need")
                ) {
                    Icon(
                        imageVector = Icons.Default.Add,
                        contentDescription = "Tambah Kebutuhan",
                        modifier = Modifier.size(24.dp)
                    )
                }
            } else if (currentNavIndex == 0) {
                FloatingActionButton(
                    onClick = { viewModel.openAddPurchaseSheet() },
                    shape = CircleShape,
                    containerColor = RoyalBlue,
                    contentColor = Color.White,
                    elevation = FloatingActionButtonDefaults.elevation(defaultElevation = 4.dp),
                    modifier = Modifier.testTag("fab_add_purchase")
                ) {
                    Icon(
                        imageVector = Icons.Default.Add,
                        contentDescription = "Catat Pembelian Baru",
                        modifier = Modifier.size(24.dp)
                    )
                }
            }
        },
        bottomBar = {
            Surface(
                shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
                color = Color.White,
                shadowElevation = 8.dp
            ) {
                NavigationBar(
                    containerColor = Color.White,
                    tonalElevation = 0.dp,
                    modifier = Modifier.windowInsetsPadding(WindowInsets.navigationBars)
                ) {
                    // Tab 1: Beranda / Material Dibeli (Mandor & Admin)
                    NavigationBarItem(
                        selected = currentNavIndex == 0,
                        onClick = { viewModel.setNavIndex(0) },
                        icon = {
                            Icon(
                                imageVector = if (currentNavIndex == 0) Icons.Filled.Home else Icons.Outlined.Home,
                                contentDescription = "Beranda",
                                modifier = Modifier.size(24.dp)
                            )
                        },
                        label = {
                            Text(
                                text = "Material",
                                fontWeight = if (currentNavIndex == 0) FontWeight.Bold else FontWeight.Medium,
                                fontSize = 12.sp
                            )
                        },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = RoyalBlue,
                            selectedTextColor = RoyalBlue,
                            unselectedIconColor = TextSecondary,
                            unselectedTextColor = TextSecondary,
                            indicatorColor = SoftBlueContainer
                        ),
                        modifier = Modifier.testTag("nav_tab_materials")
                    )

                    // Tab 2: Kebutuhan Hari Ini (Mandor & Admin)
                    NavigationBarItem(
                        selected = currentNavIndex == 1,
                        onClick = { viewModel.setNavIndex(1) },
                        icon = {
                            BadgedBox(
                                badge = {
                                    if (pendingNeedsCount > 0) {
                                        Badge(
                                            containerColor = RoyalBlue,
                                            contentColor = Color.White
                                        ) {
                                            Text(text = pendingNeedsCount.toString())
                                        }
                                    }
                                }
                            ) {
                                Icon(
                                    imageVector = if (currentNavIndex == 1) Icons.Filled.Assignment else Icons.Outlined.Assignment,
                                    contentDescription = "Kebutuhan",
                                    modifier = Modifier.size(24.dp)
                                )
                            }
                        },
                        label = {
                            Text(
                                text = "Kebutuhan",
                                fontWeight = if (currentNavIndex == 1) FontWeight.Bold else FontWeight.Medium,
                                fontSize = 12.sp
                            )
                        },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = RoyalBlue,
                            selectedTextColor = RoyalBlue,
                            unselectedIconColor = TextSecondary,
                            unselectedTextColor = TextSecondary,
                            indicatorColor = SoftBlueContainer
                        ),
                        modifier = Modifier.testTag("nav_tab_needs")
                    )

                    // Tab 3: Statistik & Laporan (Admin Only - Mandor Dashboard is restricted)
                    if (!isMandor) {
                        NavigationBarItem(
                            selected = currentNavIndex == 2,
                            onClick = { viewModel.setNavIndex(2) },
                            icon = {
                                Icon(
                                    imageVector = if (currentNavIndex == 2) Icons.Filled.Assessment else Icons.Outlined.Assessment,
                                    contentDescription = "Statistik",
                                    modifier = Modifier.size(24.dp)
                                )
                            },
                            label = {
                                Text(
                                    text = "Statistik",
                                    fontWeight = if (currentNavIndex == 2) FontWeight.Bold else FontWeight.Medium,
                                    fontSize = 12.sp
                                )
                            },
                            colors = NavigationBarItemDefaults.colors(
                                selectedIconColor = RoyalBlue,
                                selectedTextColor = RoyalBlue,
                                unselectedIconColor = TextSecondary,
                                unselectedTextColor = TextSecondary,
                                indicatorColor = SoftBlueContainer
                            ),
                            modifier = Modifier.testTag("nav_tab_analytics")
                        )
                    }
                }
            }
        }
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
        ) {
            // Smooth Horizontal Tab Transitions
            AnimatedContent(
                targetState = currentNavIndex,
                transitionSpec = {
                    if (targetState > initialState) {
                        (slideInHorizontally(animationSpec = tween(320)) { it / 3 } + fadeIn(animationSpec = tween(320)))
                            .togetherWith(slideOutHorizontally(animationSpec = tween(280)) { -it / 3 } + fadeOut(animationSpec = tween(280)))
                    } else {
                        (slideInHorizontally(animationSpec = tween(320)) { -it / 3 } + fadeIn(animationSpec = tween(320)))
                            .togetherWith(slideOutHorizontally(animationSpec = tween(280)) { it / 3 } + fadeOut(animationSpec = tween(280)))
                    }
                },
                label = "dashboard_tabs_transition"
            ) { targetIndex ->
                when (targetIndex) {
                    0 -> HomeScreen(
                        viewModel = viewModel,
                        onNavigateToNeeds = { viewModel.setNavIndex(1) }
                    )
                    1 -> DailyNeedsScreen(
                        viewModel = viewModel
                    )
                    2 -> {
                        if (!isMandor) {
                            AnalyticsScreen(
                                viewModel = viewModel
                            )
                        } else {
                            HomeScreen(
                                viewModel = viewModel,
                                onNavigateToNeeds = { viewModel.setNavIndex(1) }
                            )
                        }
                    }
                }
            }
        }
    }

    // Modal Bottom Sheets & Dialogs
    if (showAddPurchaseSheet) {
        AddPurchaseBottomSheet(
            onDismiss = { viewModel.closeAddPurchaseSheet() },
            onSave = { name, brand, unitPrice, quantity, unit, purpose, category, buyer, store ->
                viewModel.saveNewPurchase(name, brand, unitPrice, quantity, unit, purpose, category, buyer, store)
            },
            categories = viewModel.categories,
            prefillNeed = needToConvert
        )
    }

    if (showAddNeedSheet) {
        AddDailyNeedBottomSheet(
            onDismiss = { viewModel.closeAddNeedSheet() },
            onSave = { itemName, requestedQty, unit, purpose, urgency, category, requestedBy, notes ->
                viewModel.saveNewDailyNeed(itemName, requestedQty, unit, purpose, urgency, category, requestedBy, notes)
            },
            categories = viewModel.categories
        )
    }

    selectedPurchaseDetail?.let { purchaseItem ->
        MaterialDetailDialog(
            item = purchaseItem,
            canDelete = !isMandor,
            onDismiss = { viewModel.closePurchaseDetail() },
            onDelete = { viewModel.deletePurchase(it) }
        )
    }
}
