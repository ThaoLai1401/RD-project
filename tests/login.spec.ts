import { test, expect } from '@playwright/test';
import { ProjectPageObjects } from '../resources/pageObjects';
import { CommonFunctions } from '../resources/commonFunctions';

// Test data and variables
const HOST = 'https://rd-stage.web.app/';
const BROWSER = 'chromium'; // Playwright uses 'chromium', 'firefox', 'webkit'
const USER_NAME = 'thao.lai@ogilvy.com';
const PASSSWORD = 'PassW0rd2024#';
const INCORRECT_USER_NAME = 'dinhluyennguyen@ogilvy.com';
const INCORRECT_PASSSWORD = 'PassW0rd2025#';
const LOCKED_USER_NAME = 'thanhtung.nguyen@ogilvy.com';
const FIRST_LOGIN_USER = 'hanhquynh.vo@ogilvy.com';
const EMPTY = '';
import { Page } from '@playwright/test';
async function setup(page: Page) {
  const objects = new ProjectPageObjects(page);
  const common = new CommonFunctions(page);
  return { objects, common };
}

test.describe('Login Suite', () => {
  test.setTimeout(120000);

  test('Login_1: User logins to system with correct account', async ({ page }) => {
    const { common } = await setup(page);
    await common.login(HOST, USER_NAME, PASSSWORD);
  });

  test('Login_2: User logins to system with incorrect account', async ({ page }) => {
    const { objects, common } = await setup(page);
    // Empty username
    // Use helper for opening Sign In, then submit empty identifier intentionally.
    await common.openOktaSignIn(HOST);
    await common.submitIdentifier(EMPTY);
    await objects.errorMessage.waitFor({ state: 'visible', timeout: 10000 });
    await expect(objects.errorMessage).toHaveText('We found some errors. Please review the form and make corrections.');

    // Empty password
    // Use helper for Sign In + username step, then submit empty password for validation.
    await common.openOktaSignIn(HOST);
    await common.submitIdentifier(USER_NAME);
    await common.submitPasswordAndSignIn(EMPTY);
    await objects.errorMessage.waitFor({ state: 'visible', timeout: 10000 });
    await expect(objects.errorMessage).toHaveText('We found some errors. Please review the form and make corrections.');

    // Incorrect username and correct password
    // Use full login helper for invalid username scenario.
    await common.attemptLogin(HOST, INCORRECT_USER_NAME, PASSSWORD);
    await objects.errorMessage.waitFor({ state: 'visible', timeout: 10000 });
    await expect(objects.errorMessage).toHaveText('Unable to sign in');

    // Correct username and incorrect password
    // Use full login helper for invalid password scenario.
    await common.attemptLogin(HOST, USER_NAME, INCORRECT_PASSSWORD);
    await objects.errorMessage.waitFor({ state: 'visible', timeout: 10000 });
    await expect(objects.errorMessage).toHaveText('Unable to sign in');
  });

  test('Login_3: User has not been added to system', async ({ page }) => {
    const { objects, common } = await setup(page);
    await common.attemptLogin(HOST, LOCKED_USER_NAME, PASSSWORD);
    await objects.errorMessage.waitFor({ state: 'visible', timeout: 10000 });
    await expect(objects.errorMessage).toHaveText('Unable to sign in');
  });

  test('Login_4: User logs out from the system', async ({ page }) => {
    const { common, objects } = await setup(page);
    await common.login(HOST, USER_NAME, PASSSWORD);
    await objects.btnSettings.click();
    await objects.btnLogout.click();
    await expect(objects.btnLoginWithOkta).toBeVisible();
  });

  // Login_5 is a long scenario with onboarding and tooltips
  test('Login_5: Login with First Login User and onboarding', async ({ page }) => {
    const { objects, common } = await setup(page);
    
    // ===== FIRST LOGIN =====
    // Use full login helper, then continue with onboarding validations.
    await common.attemptLogin(HOST, FIRST_LOGIN_USER, PASSSWORD);
    
    // Welcome screen
    await objects.btnContinue.waitFor({ state: 'visible', timeout: 30000 });
    await objects.btnContinue.click();
    await objects.btnCreateRdWorkspace.waitFor({ state: 'visible', timeout: 20000 });
    await objects.btnCreateRdWorkspace.click();
    await objects.bgSurfaceNeutralPrimary.first().waitFor({ state: 'visible', timeout: 120000 });

    // Verify tooltip in Preset Kit
    await objects.btnCreateNewWorkspace.click();
    await objects.btnProposalResponse.waitFor({ state: 'visible', timeout: 20000 });
    await expect(objects.presetkitTooltip).toBeVisible({ timeout: 10000 });
    await objects.btnClosePresetkit.click();
    await page.waitForTimeout(2000);

    // Verify tooltip in Briefing
    await objects.projectItem.first().click();
    await objects.btnTooltipBriefing.waitFor({ state: 'visible', timeout: 20000 });
    await page.waitForTimeout(1000);
    await objects.btnTooltipBriefing.click();
    await page.waitForTimeout(1000);
    await objects.btnNext.click();
    await page.waitForTimeout(1000);
    await objects.btnNext.click();
    await page.waitForTimeout(1000);
    await objects.btnNext.click();
    await page.waitForTimeout(1000);
    await objects.btnNext.click();
    await page.waitForTimeout(1000);
    await objects.btnDone.click();
    await page.waitForTimeout(1000);
    
    // Verify tooltip in Mindsets
    await objects.leftMenu.hover();
    await objects.menuMindsets.waitFor({ state: 'visible' });
    await objects.menuMindsets.click();
    await objects.btnExploreNow.waitFor({ state: 'visible', timeout: 20000 });
    await objects.btnExploreNow.click();
    await page.waitForTimeout(1000);
    await objects.btnNext.click();
    await page.waitForTimeout(1000);
    await objects.btnNext.click();
    await page.waitForTimeout(1000);
    await objects.btnDone.click();
    await page.waitForTimeout(1000);
    
    // Return to home
    await objects.leftMenu.hover();
    await objects.btnHome.first().waitFor({ state: 'visible' });
    await objects.btnHome.first().click();
    await objects.bgSurfaceNeutralPrimary.first().waitFor({ state: 'visible', timeout: 120000 });
    
    // Logout
    await objects.btnSettings.click();
    await objects.btnLogout.click();
    await expect(objects.btnLoginWithOkta).toBeVisible({ timeout: 60000 });

    // ===== SECOND LOGIN =====
    // Verify onboarding tooltips are not shown after first successful onboarding.
    // Login again explicitly: if Okta asks for credentials, submit them.
    await objects.btnLoginWithOkta.click();

    await objects.btnContinue.waitFor({ state: 'visible', timeout: 60000 });
    await objects.btnContinue.click();
    await objects.btnCreateRdWorkspace.waitFor({ state: 'visible', timeout: 60000 });
    await objects.btnCreateRdWorkspace.click();
    await objects.bgSurfaceNeutralPrimary.first().waitFor({ state: 'visible', timeout: 120000 });

    await objects.btnCreateNewWorkspace.waitFor({ state: 'visible', timeout: 60000 });
    await objects.btnCreateNewWorkspace.click();
    await objects.btnProposalResponse.waitFor({ state: 'visible', timeout: 60000 });
    await expect(objects.btnTooltipBriefing).not.toBeVisible();
    await objects.btnClosePresetkit.click();
    await page.waitForTimeout(3000);

    await objects.projectItem.first().click();
    await page.waitForTimeout(3000);
    await expect(objects.btnTooltipBriefing).not.toBeVisible();

    await objects.leftMenu.hover();
    await objects.menuMindsets.waitFor({ state: 'visible' });
    await objects.menuMindsets.click();
    await page.waitForTimeout(3000);
    await expect(objects.btnExploreNow).not.toBeVisible();
  });
});
