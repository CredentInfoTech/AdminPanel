/*eslint-disable @typescript-eslint/no-explicit-any */
import { sp } from "@pnp/sp/presets/all";

/**
 * Utility functions to add and remove users from SharePoint groups.
 */
export class GroupManager {
  /**
   * Get group(s) by name
   */
  static async getGroupsByName(groupName: string): Promise<any[]> {
    return sp.web.siteGroups
      .filter(`Title eq '${groupName.replace(/'/g, "''")}'`)
      .get();
  }

  /**
   * Get users in a group by group id
   */
  static async getUsersInGroup(groupId: number): Promise<any[]> {
    return sp.web.siteGroups.getById(groupId).users.get();
  }

  /**
   * Add a user to a SharePoint group by group name.
   * @param groupName The name of the SharePoint group
   * @param userLoginName The login name (email or claims) of the user
   */
  static async addUserToGroup(
    groupName: string,
    userLoginName: string
  ): Promise<void> {
    await sp.web.siteGroups.getByName(groupName).users.add(userLoginName);
  }

  /**
   * Remove a user from a SharePoint group by group name.
   * @param groupName The name of the SharePoint group
   * @param userLoginName The login name (email or claims) of the user
   */
  static async removeUserFromGroup(
    groupName: string,
    userLoginName: string
  ): Promise<void> {
    await sp.web.siteGroups
      .getByName(groupName)
      .users.removeByLoginName(userLoginName);
  }

  /**
   * Search for users by name or email within the site collection.
   */
  static async searchUser(keyword: string): Promise<any[]> {
    if (!keyword || keyword.trim().length < 2) return [];

    const results = await sp.web.siteUsers
      .filter(
        `substringof('${keyword}', Title) or substringof('${keyword}', Email)`
      )
      .get();

    return results.map((u: any) => ({
      Title: u.Title,
      Email: u.Email,
      LoginName: u.LoginName,
    }));
  }
}
