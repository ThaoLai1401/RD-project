import { test, expect, Page } from '@playwright/test';
import { ProjectPageObjects } from '../resources/pageObjects';
import { CommonFunctions } from '../resources/commonFunctions';

// Test data
const HOST = 'https://rd-stage.web.app/';
const USER_NAME = 'thao.lai@ogilvy.com';
const PASSSWORD = 'PassW0rd2024#';

const PROMPT_HSBC = 'Create a project for HSBC to marketing new banking service in Hong Kong, target is to increase sale revenue. Do not ask me anymore question';
const PROMPT_CREATE_MINDSET = 'Create a new mindset for young urban professionals in Hong Kong who love banking services';

async function setup(page: Page) {
  const objects = new ProjectPageObjects(page);
  const common = new CommonFunctions(page);
  return { objects, common };
}

test.describe('Mindsets Suite', () => {
  test.setTimeout(900000); // 15 minutes for the full mindset generation flow

  test('Mindsets_1: Generate a new Mindset and update it', async ({ page }) => {
    const { objects, common } = await setup(page);

    // Login
    await common.login(HOST, USER_NAME, PASSSWORD);

    // Ask Agent to create a new project 
    await common.createProjectViaAgent(PROMPT_HSBC);

    // Go to the Mindsets module.
    await objects.leftMenu.hover();
    await page.waitForTimeout(1000); 
    await objects.menuMindsets.waitFor({ state: 'visible', timeout: 30000 });
    await objects.menuMindsets.click();

    // Verify there are 3 Mindsets created.
    await expect(objects.mindsetItem).toHaveCount(3, { timeout: 30000 });

    // Verify there are 3 Influencers created.
    await objects.influencerTab.click();
    await expect(objects.influencerItem).toHaveCount(3, { timeout: 15000 });

    // Ask the Agent to create a new mindset via chat. 
    await common.chatMindsetCreate(PROMPT_CREATE_MINDSET, true);

    // Wait for the new mindset generation skeleton to appear then disappear.
    await objects.genNewMindsetLoading.first().waitFor({ state: 'visible', timeout: 15000 });
    await objects.genNewMindsetLoading.first().waitFor({ state: 'hidden', timeout: 90000 });

    // Ensure the mindset name finished loading on the Personal Profile tab.
    await objects.personalProfileTab.click();
    await objects.nameLoading.first().waitFor({ state: 'hidden', timeout: 30000 });

    // Go back to Mindsets overview and verify the count is now 4.
    await objects.btnBackToMindsetOverview.click();
    await expect(objects.mindsetItem).toHaveCount(4, { timeout: 30000 });

    // Verify number of Influencers is 4 as well
    await objects.influencerTab.click();
    await expect(objects.influencerItem).toHaveCount(4, { timeout: 15000 });

    // Open a mindset and walk through all profile tabs.
    await objects.primaryTab.click();
    await page.waitForTimeout(1000); 
    await objects.mindsetItem.first().click();
    await objects.personalProfileTab.waitFor({ state: 'visible', timeout: 15000 });
    await objects.personalProfileTab.click();
    await page.waitForTimeout(1000); 
    await objects.cognitiveProfileTab.click();
    await page.waitForTimeout(1000); 
    await objects.categoryPreferenceTab.click();
    await page.waitForTimeout(1000); 
    await objects.purchaseDynamicsTab.click();
    await page.waitForTimeout(1000); 
    await objects.channelsTouchpointsTab.click();
    await page.waitForTimeout(1000); 

    // Edit the mindset: open the ellipsis menu and choose "Edit mindset".
    await objects.btnEllipsisMindset.click();
    await objects.btnEditMindset.waitFor({ state: 'visible', timeout: 10000 });
    await objects.btnEditMindset.click();

    // Update the mindset name with "<current name> updated".
    await objects.txtMindsetName.waitFor({ state: 'visible', timeout: 10000 });
    const currentMindsetName = (await objects.txtMindsetName.inputValue()).trim();
    const updatedMindsetName = `${currentMindsetName} updated`;
    await objects.txtMindsetName.fill(updatedMindsetName);

    // Update the avatar by uploading an image from device.
    await objects.inputMindsetAvatar.setInputFiles('uploaded files/testing_default_profile.png');
    await page.waitForTimeout(2000);

    // Save the mindset and verify the updated name shows on the overview page.
    await objects.btnSaveMindset.click();
    await objects.btnBackToMindsetOverview.click();
    await expect(page.getByText(updatedMindsetName).first()).toBeVisible({ timeout: 30000 });
  });
});
